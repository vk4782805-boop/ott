package com.prime.ott.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.prime.ott.dto.HomeTheatreDtos;
import com.prime.ott.service.HomeTheatreHub;
import com.prime.ott.service.HomeTheatreRoom;
import com.prime.ott.service.HomeTheatreService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.ConcurrentWebSocketSessionDecorator;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Realtime channel for a home theatre. The server never sees the movie or the
 * camera streams: it only relays chat, host playback commands and WebRTC
 * offers/answers/ICE candidates between participants.
 */
@Component
@RequiredArgsConstructor
public class HomeTheatreSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(HomeTheatreSocketHandler.class);
    private static final int MAX_CHAT_LENGTH = 600;

    private final HomeTheatreService service;
    private final HomeTheatreHub hub;
    private final ObjectMapper objectMapper;

    @Override
    public void afterConnectionEstablished(WebSocketSession rawSession) {
        WebSocketSession session = new ConcurrentWebSocketSessionDecorator(rawSession, 10_000, 512 * 1024);

        String code = queryParam(rawSession, "code");
        String hostToken = queryParam(rawSession, "hostToken");
        HomeTheatreRoom room = service.find(code);
        if (room == null) {
            reject(session, "This home theatre invitation is not valid.");
            return;
        }

        boolean host = hostToken != null && !hostToken.isBlank();
        if (host && !room.matchesHostToken(hostToken)) {
            reject(session, "Host credentials are not valid.");
            return;
        }

        String requestedName = queryParam(rawSession, "name");
        String displayName = host
                ? room.getHostName()
                : HomeTheatreService.cleanName(requestedName, "Guest");

        String participantId = UUID.randomUUID().toString();
        HomeTheatreDtos.Participant participant = new HomeTheatreDtos.Participant(
                participantId,
                displayName,
                host,
                false,
                false,
                System.currentTimeMillis());

        room.getParticipants().put(participantId, participant);
        if (host) {
            room.getHostSessions().add(participantId);
        }
        hub.register(new HomeTheatreHub.Holder(room.getId(), participantId, displayName, host, session));

        Map<String, Object> welcome = new LinkedHashMap<>();
        welcome.put("type", "welcome");
        welcome.put("selfId", participantId);
        welcome.put("host", host);
        welcome.put("party", service.info(room));
        welcome.put("participants", room.participantList());
        welcome.put("chat", room.chatSnapshot());
        welcome.put("playback", room.playback());
        hub.send(hub.find(session.getId()), welcome);

        hub.broadcast(room.getId(), Map.of(
                "type", "participant:joined",
                "participant", participant), participantId);

        if (host) {
            hub.broadcast(room.getId(), Map.of(
                    "type", "host",
                    "online", true,
                    "name", room.getHostName()), participantId);
        }
        log.debug("Home theatre {} joined by {} ({})", room.getCode(), displayName, host ? "host" : "guest");
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        HomeTheatreHub.Holder holder = hub.find(session.getId());
        if (holder == null) {
            return;
        }
        HomeTheatreRoom room = service.findById(holder.roomId());
        if (room == null) {
            return;
        }

        JsonNode root;
        try {
            root = objectMapper.readTree(message.getPayload());
        } catch (Exception ex) {
            return;
        }
        String type = root.path("type").asText("");
        switch (type) {
            case "control", "sync" -> handlePlayback(room, holder, root, type);
            case "chat" -> handleChat(room, holder, root);
            case "state" -> handleState(room, holder, root);
            case "rtc" -> handleRtc(room, holder, root);
            case "end" -> handleEnd(room, holder);
            default -> {
                // Ignore unknown message types so newer clients stay compatible.
            }
        }
    }

    private void handlePlayback(HomeTheatreRoom room, HomeTheatreHub.Holder holder, JsonNode root, String type) {
        if (!holder.host()) {
            return;
        }
        double position = Math.max(0, root.path("position").asDouble(0));
        boolean playing = root.path("playing").asBoolean(false);
        String action = root.path("action").asText(type.equals("sync") ? "sync" : "seek");
        long at = System.currentTimeMillis();
        room.updatePlayback(position, playing);

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("type", "control");
        payload.put("action", action);
        payload.put("position", position);
        payload.put("playing", playing);
        payload.put("at", at);
        hub.broadcast(room.getId(), payload, holder.participantId());
    }

    private void handleChat(HomeTheatreRoom room, HomeTheatreHub.Holder holder, JsonNode root) {
        String text = root.path("text").asText("").strip();
        if (text.isEmpty()) {
            return;
        }
        if (text.length() > MAX_CHAT_LENGTH) {
            text = text.substring(0, MAX_CHAT_LENGTH);
        }
        HomeTheatreDtos.ChatMessage chatMessage = room.addChat(holder.participantId(), holder.name(), text);
        hub.broadcast(room.getId(), Map.of("type", "chat", "message", chatMessage), null);
    }

    private void handleState(HomeTheatreRoom room, HomeTheatreHub.Holder holder, JsonNode root) {
        boolean micOn = root.path("micOn").asBoolean(false);
        boolean cameraOn = root.path("cameraOn").asBoolean(false);
        HomeTheatreDtos.Participant participant = room.getParticipants().computeIfPresent(
                holder.participantId(),
                (key, existing) -> new HomeTheatreDtos.Participant(
                        existing.id(),
                        existing.name(),
                        existing.host(),
                        micOn,
                        cameraOn,
                        existing.joinedAt()));
        if (participant != null) {
            hub.broadcast(room.getId(), Map.of("type", "participant:updated", "participant", participant), null);
        }
    }

    private void handleRtc(HomeTheatreRoom room, HomeTheatreHub.Holder holder, JsonNode root) {
        String target = root.path("target").asText("");
        JsonNode signal = root.get("signal");
        if (target.isBlank() || signal == null || signal.isNull()) {
            return;
        }
        if (!room.getParticipants().containsKey(target)) {
            return;
        }
        hub.sendTo(room.getId(), target, Map.of(
                "type", "rtc",
                "from", holder.participantId(),
                "signal", signal));
    }

    private void handleEnd(HomeTheatreRoom room, HomeTheatreHub.Holder holder) {
        if (!holder.host()) {
            return;
        }
        service.remove(room);
        hub.endRoom(room.getId());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        HomeTheatreHub.Holder holder = hub.remove(session.getId());
        if (holder == null) {
            return;
        }
        HomeTheatreRoom room = service.findById(holder.roomId());
        if (room == null) {
            return;
        }
        room.getParticipants().remove(holder.participantId());
        boolean hostWentOffline = false;
        if (holder.host()) {
            room.getHostSessions().remove(holder.participantId());
            hostWentOffline = !room.isHostOnline();
        }

        hub.broadcast(room.getId(), Map.of(
                "type", "participant:left",
                "participantId", holder.participantId(),
                "name", holder.name()), null);

        if (hostWentOffline) {
            // Freeze playback so guests do not drift apart while nobody is in control.
            room.updatePlayback(room.playback().position(), false);
            hub.broadcast(room.getId(), Map.of(
                    "type", "control",
                    "action", "pause",
                    "position", room.playback().position(),
                    "playing", false,
                    "at", System.currentTimeMillis()), null);
            hub.broadcast(room.getId(), Map.of(
                    "type", "host",
                    "online", false,
                    "name", room.getHostName()), null);
        }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        log.debug("Home theatre transport error: {}", exception.getMessage());
        try {
            session.close(CloseStatus.SERVER_ERROR);
        } catch (Exception ignored) {
            // The connection is already gone.
        }
    }

    private void reject(WebSocketSession session, String message) {
        try {
            session.sendMessage(new TextMessage(objectMapper.writeValueAsString(
                    Map.of("type", "error", "message", message))));
        } catch (Exception ignored) {
            // The peer may have disconnected before we could explain why.
        }
        try {
            session.close(CloseStatus.POLICY_VIOLATION.withReason("Rejected"));
        } catch (Exception ignored) {
            // Nothing else to do.
        }
    }

    private String queryParam(WebSocketSession session, String name) {
        if (session.getUri() == null) {
            return null;
        }
        List<String> values = UriComponentsBuilder.fromUri(session.getUri()).build().getQueryParams().get(name);
        if (values == null || values.isEmpty()) {
            return null;
        }
        try {
            return URLDecoder.decode(values.get(0), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            return values.get(0);
        }
    }
}
