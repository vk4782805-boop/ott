package com.prime.ott.service;

import com.prime.ott.dto.HomeTheatreDtos;
import com.prime.ott.model.Episode;
import com.prime.ott.model.Title;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Creates and tracks home theatre invitations.
 *
 * <p>Invites are public: anyone holding the code (or scanning the QR) can join
 * until the host ends the theatre. Only the creator receives the host token and
 * therefore the playback controls.</p>
 */
@Service
@RequiredArgsConstructor
public class HomeTheatreService {

    private static final Duration ROOM_RETENTION = Duration.ofHours(1);
    private static final char[] CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".toCharArray();

    private final CatalogService catalogService;

    private final Map<String, HomeTheatreRoom> roomsByCode = new ConcurrentHashMap<>();
    private final Map<String, HomeTheatreRoom> roomsById = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    public HomeTheatreDtos.CreateResponse create(String slug, String episodeId, String hostName, Double startSeconds) {
        if (slug == null || slug.isBlank()) {
            throw ApiException.badRequest("Choose a movie or show for the home theatre");
        }
        cleanup();
        Title title = catalogService.findTitle(slug.strip());
        if (!CatalogService.isPublished(title)) {
            throw ApiException.notFound("Title not found");
        }

        String type = title.getType() == null ? "MOVIE" : title.getType();
        Episode episode = null;
        String streamUrl = DemoMedia.resolve(title.getVideoUrl(), title.getSlug());
        String subtitleUrl = title.getSubtitlesUrl();

        if ("SERIES".equalsIgnoreCase(type) || (episodeId != null && !episodeId.isBlank())) {
            episode = selectEpisode(title, episodeId);
            if (episode != null) {
                streamUrl = DemoMedia.resolve(episode.getVideoUrl(), episode.getId());
                subtitleUrl = episode.getSubtitlesUrl();
            } else if ("SERIES".equalsIgnoreCase(type)) {
                throw ApiException.badRequest("This show has no episodes to play yet");
            }
        }

        HomeTheatreDtos.TitleInfo titleInfo = new HomeTheatreDtos.TitleInfo(
                title.getId(),
                title.getSlug(),
                title.getName(),
                type,
                title.getYear(),
                title.getRuntimeMinutes(),
                title.getMaturityRating(),
                title.getBadge(),
                title.getPosterFrom(),
                title.getPosterTo(),
                title.getBackdropFrom(),
                title.getBackdropTo(),
                title.getMotif(),
                title.getPosterUrl(),
                title.getBackdropUrl());

        HomeTheatreDtos.EpisodeInfo episodeInfo = episode == null
                ? null
                : new HomeTheatreDtos.EpisodeInfo(
                        episode.getId(),
                        episode.getName(),
                        episode.getSeason(),
                        episode.getNumber(),
                        episode.getRuntimeMinutes());

        HomeTheatreRoom room = new HomeTheatreRoom(
                newCode(),
                newHostToken(),
                cleanName(hostName, "Host"),
                titleInfo,
                episodeInfo,
                streamUrl == null ? "" : streamUrl,
                subtitleUrl == null ? "" : subtitleUrl,
                startSeconds == null || !Double.isFinite(startSeconds) ? 0 : Math.max(0, startSeconds));

        roomsByCode.put(room.getCode(), room);
        roomsById.put(room.getId(), room);
        return new HomeTheatreDtos.CreateResponse(room.getCode(), room.getHostToken(), info(room));
    }

    public HomeTheatreRoom find(String code) {
        if (code == null || code.isBlank()) {
            return null;
        }
        return roomsByCode.get(code.strip().toUpperCase());
    }

    public HomeTheatreRoom findRequired(String code) {
        HomeTheatreRoom room = find(code);
        if (room == null) {
            throw ApiException.notFound("This home theatre invitation was not found");
        }
        return room;
    }

    public HomeTheatreRoom findById(String id) {
        return roomsById.get(id);
    }

    public HomeTheatreDtos.PartyInfo info(HomeTheatreRoom room) {
        return new HomeTheatreDtos.PartyInfo(
                room.getCode(),
                room.getTitle(),
                room.getEpisode(),
                room.getStreamUrl(),
                room.getSubtitleUrl(),
                room.getHostName(),
                room.getParticipants().size(),
                room.isHostOnline(),
                "/home-theatre/" + room.getCode());
    }

    /**
     * Ends a theatre for good: the room is dropped, so its code and link stop
     * working. The next time the host starts one they get a brand new code.
     */
    public HomeTheatreRoom end(String code, String hostToken) {
        HomeTheatreRoom room = findRequired(code);
        if (!room.matchesHostToken(hostToken)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the host can end this theatre");
        }
        remove(room);
        return room;
    }

    public void remove(HomeTheatreRoom room) {
        roomsByCode.remove(room.getCode(), room);
        roomsById.remove(room.getId());
    }

    public static String cleanName(String name, String fallback) {
        if (name == null) {
            return fallback;
        }
        String cleaned = name.strip().replaceAll("\\p{Cntrl}", "").replaceAll("\\s+", " ");
        if (cleaned.length() > 40) {
            cleaned = cleaned.substring(0, 40).strip();
        }
        return cleaned.isBlank() ? fallback : cleaned;
    }

    private Episode selectEpisode(Title title, String episodeId) {
        List<Episode> episodes = title.getEpisodes() == null ? List.of() : title.getEpisodes();
        if (episodes.isEmpty()) {
            return null;
        }
        if (episodeId != null && !episodeId.isBlank()) {
            for (Episode episode : episodes) {
                if (episodeId.equals(episode.getId())) {
                    return episode;
                }
            }
        }
        List<Episode> sorted = new ArrayList<>(episodes);
        sorted.sort(Comparator
                .comparingInt(Episode::getSeason)
                .thenComparingInt(Episode::getNumber));
        return sorted.get(0);
    }

    private String newCode() {
        for (int attempt = 0; attempt < 64; attempt++) {
            StringBuilder builder = new StringBuilder(6);
            for (int index = 0; index < 6; index++) {
                builder.append(CODE_ALPHABET[random.nextInt(CODE_ALPHABET.length)]);
            }
            String code = builder.toString();
            if (!roomsByCode.containsKey(code)) {
                return code;
            }
        }
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not create a theatre invitation");
    }

    private String newHostToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /** Drop long-abandoned rooms so the in-memory registry cannot grow forever. */
    private void cleanup() {
        Instant cutoff = Instant.now().minus(ROOM_RETENTION);
        for (HomeTheatreRoom room : roomsById.values()) {
            if (room.getParticipants().isEmpty() && room.getCreatedAt().isBefore(cutoff)) {
                roomsById.remove(room.getId());
                roomsByCode.remove(room.getCode(), room);
            }
        }
    }
}
