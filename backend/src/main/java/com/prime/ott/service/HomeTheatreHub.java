package com.prime.ott.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Keeps the live WebSocket sessions for every home theatre and fans messages
 * out to the room. Chat, playback sync and WebRTC signalling all flow through
 * here.
 */
@Component
@RequiredArgsConstructor
public class HomeTheatreHub {

    private static final Logger log = LoggerFactory.getLogger(HomeTheatreHub.class);

    public record Holder(
            String roomId,
            String participantId,
            String name,
            boolean host,
            WebSocketSession session) {
    }

    private final ObjectMapper objectMapper;
    private final Map<String, Map<String, Holder>> rooms = new ConcurrentHashMap<>();
    private final Map<String, Holder> sessions = new ConcurrentHashMap<>();

    public void register(Holder holder) {
        rooms.computeIfAbsent(holder.roomId(), key -> new ConcurrentHashMap<>())
                .put(holder.participantId(), holder);
        sessions.put(holder.session().getId(), holder);
    }

    public Holder remove(String sessionId) {
        Holder holder = sessions.remove(sessionId);
        if (holder == null) {
            return null;
        }
        Map<String, Holder> room = rooms.get(holder.roomId());
        if (room != null) {
            room.remove(holder.participantId());
            if (room.isEmpty()) {
                rooms.remove(holder.roomId());
            }
        }
        return holder;
    }

    public Holder find(String sessionId) {
        return sessions.get(sessionId);
    }

    public void send(Holder holder, Object payload) {
        String json = toJson(payload);
        if (json == null) {
            return;
        }
        sendRaw(holder.session(), json);
    }

    public void broadcast(String roomId, Object payload, String exceptParticipantId) {
        Map<String, Holder> room = rooms.get(roomId);
        if (room == null || room.isEmpty()) {
            return;
        }
        String json = toJson(payload);
        if (json == null) {
            return;
        }
        for (Holder holder : room.values()) {
            if (exceptParticipantId != null && exceptParticipantId.equals(holder.participantId())) {
                continue;
            }
            sendRaw(holder.session(), json);
        }
    }

    public void sendTo(String roomId, String participantId, Object payload) {
        Map<String, Holder> room = rooms.get(roomId);
        if (room == null) {
            return;
        }
        Holder holder = room.get(participantId);
        if (holder != null) {
            send(holder, payload);
        }
    }

    public int sessionCount(String roomId) {
        Map<String, Holder> room = rooms.get(roomId);
        return room == null ? 0 : room.size();
    }

    /**
     * Ends every live connection in a room and tells each participant why.
     * The room is forgotten, so later joins fail with "invitation not found".
     */
    public void endRoom(String roomId) {
        Map<String, Holder> room = rooms.remove(roomId);
        if (room == null || room.isEmpty()) {
            return;
        }
        String json = toJson(Map.of(
                "type", "ended",
                "message", "The host ended this home theatre."));
        for (Holder holder : room.values()) {
            sessions.remove(holder.session().getId());
            if (json != null) {
                sendRaw(holder.session(), json);
            }
            try {
                holder.session().close(CloseStatus.NORMAL);
            } catch (Exception ignored) {
                // The peer is already gone.
            }
        }
    }

    private String toJson(Object payload) {
        try {
            return objectMapper.writeValueAsString(payload);
        } catch (Exception ex) {
            log.warn("Could not serialise home theatre message", ex);
            return null;
        }
    }

    private void sendRaw(WebSocketSession session, String json) {
        if (session == null || !session.isOpen()) {
            return;
        }
        try {
            session.sendMessage(new TextMessage(json));
        } catch (IOException | IllegalStateException ex) {
            log.debug("Dropping home theatre message for a closed session: {}", ex.getMessage());
        }
    }
}
