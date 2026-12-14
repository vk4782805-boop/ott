package com.prime.ott.service;

import com.prime.ott.dto.HomeTheatreDtos;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Runtime state for a single home theatre room. Rooms live in memory only:
 * an invitation stays valid until the host ends the theatre, and the WebRTC
 * media never touches the server.
 */
public class HomeTheatreRoom {

    private static final int MAX_CHAT_MESSAGES = 200;

    private final String id = UUID.randomUUID().toString();
    private final String hostToken;
    private final String hostName;
    private final Instant createdAt = Instant.now();
    private final String streamUrl;
    private final String subtitleUrl;
    private final HomeTheatreDtos.TitleInfo title;
    private final HomeTheatreDtos.EpisodeInfo episode;

    private volatile String code;
    private volatile double playbackPosition;
    private volatile boolean playing;
    private volatile long playbackUpdatedAt = System.currentTimeMillis();

    private final Map<String, HomeTheatreDtos.Participant> participants = new ConcurrentHashMap<>();
    private final Set<String> hostSessions = ConcurrentHashMap.newKeySet();
    private final List<HomeTheatreDtos.ChatMessage> chat = new CopyOnWriteArrayList<>();
    private final AtomicInteger messageSequence = new AtomicInteger();

    public HomeTheatreRoom(
            String code,
            String hostToken,
            String hostName,
            HomeTheatreDtos.TitleInfo title,
            HomeTheatreDtos.EpisodeInfo episode,
            String streamUrl,
            String subtitleUrl,
            double initialPosition) {
        this.code = code;
        this.hostToken = hostToken;
        this.hostName = hostName;
        this.title = title;
        this.episode = episode;
        this.streamUrl = streamUrl;
        this.subtitleUrl = subtitleUrl;
        this.playbackPosition = initialPosition;
    }

    public String getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getHostToken() {
        return hostToken;
    }

    public String getHostName() {
        return hostName;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getStreamUrl() {
        return streamUrl;
    }

    public String getSubtitleUrl() {
        return subtitleUrl;
    }

    public HomeTheatreDtos.TitleInfo getTitle() {
        return title;
    }

    public HomeTheatreDtos.EpisodeInfo getEpisode() {
        return episode;
    }

    public boolean matchesHostToken(String token) {
        if (token == null) {
            return false;
        }
        return MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8),
                hostToken.getBytes(StandardCharsets.UTF_8));
    }

    public Map<String, HomeTheatreDtos.Participant> getParticipants() {
        return participants;
    }

    public List<HomeTheatreDtos.Participant> participantList() {
        return new ArrayList<>(participants.values());
    }

    public Set<String> getHostSessions() {
        return hostSessions;
    }

    public boolean isHostOnline() {
        return !hostSessions.isEmpty();
    }

    public HomeTheatreDtos.Playback playback() {
        return new HomeTheatreDtos.Playback(playbackPosition, playing, playbackUpdatedAt);
    }

    public void updatePlayback(double position, boolean playing) {
        this.playbackPosition = Math.max(0, position);
        this.playing = playing;
        this.playbackUpdatedAt = System.currentTimeMillis();
    }

    public List<HomeTheatreDtos.ChatMessage> chatSnapshot() {
        return new ArrayList<>(chat);
    }

    public HomeTheatreDtos.ChatMessage addChat(String participantId, String name, String text) {
        HomeTheatreDtos.ChatMessage message = new HomeTheatreDtos.ChatMessage(
                id + "-" + messageSequence.incrementAndGet(),
                participantId,
                name,
                text,
                System.currentTimeMillis());
        chat.add(message);
        while (chat.size() > MAX_CHAT_MESSAGES) {
            chat.remove(0);
        }
        return message;
    }
}
