package com.prime.ott.dto;

/**
 * Payloads exchanged between the web client and the home theatre service.
 * A "home theatre" is an invite-only Zineflix watch party: one host controls
 * playback while everyone else joins with the same movie and can see, hear and
 * chat with each other.
 */
public final class HomeTheatreDtos {

    private HomeTheatreDtos() {
    }

    public record CreateRequest(String slug, String episodeId, String hostName, Double startSeconds) {
    }

    public record EndRequest(String hostToken) {
    }

    public record TitleInfo(
            String id,
            String slug,
            String name,
            String type,
            int year,
            int runtimeMinutes,
            String maturityRating,
            String badge,
            String posterFrom,
            String posterTo,
            String backdropFrom,
            String backdropTo,
            String motif,
            String posterUrl,
            String backdropUrl) {
    }

    public record EpisodeInfo(
            String id,
            String name,
            int season,
            int number,
            int runtimeMinutes) {
    }

    public record PartyInfo(
            String code,
            TitleInfo title,
            EpisodeInfo episode,
            String streamUrl,
            String subtitleUrl,
            String hostName,
            int participants,
            boolean hostOnline,
            String joinPath) {
    }

    public record CreateResponse(String code, String hostToken, PartyInfo party) {
    }

    public record Participant(
            String id,
            String name,
            boolean host,
            boolean micOn,
            boolean cameraOn,
            long joinedAt) {
    }

    public record ChatMessage(
            String id,
            String participantId,
            String name,
            String text,
            long at) {
    }

    public record Playback(double position, boolean playing, long updatedAt) {
    }
}
