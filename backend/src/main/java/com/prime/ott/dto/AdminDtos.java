package com.prime.ott.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;
import java.util.Map;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record LoginRequest(
            @NotBlank String email,
            @NotBlank String password) {
    }

    public record LoginResponse(String token, String email, String name) {
    }

    public record ProfileSummary(
            String id,
            String name,
            String avatar,
            boolean kids,
            String language) {
    }

    public record UserSummary(
            String id,
            String name,
            String email,
            String role,
            String plan,
            String createdAt,
            List<ProfileSummary> profiles) {
    }

    public record StatusRequest(String status, String scheduledAt) {
    }

    public record EpisodeInput(
            String id,
            Integer season,
            Integer number,
            String name,
            String subtitle,
            String synopsis,
            Integer runtimeMinutes,
            String videoUrl,
            String releaseDate,
            String subtitlesUrl,
            String stillFrom,
            String stillTo,
            String stillUrl) {
    }

    /**
     * The complete CMS payload. One record covers every content type; fields
     * that only apply to some categories live in {@code metadata}.
     */
    public record TitleInput(
            String slug,
            @NotBlank String name,
            String type,
            @NotBlank String contentType,
            String subtitle,
            String synopsis,
            String tagline,
            Integer year,
            String maturityRating,
            String certification,
            String ageRestriction,
            Double imdbRating,
            Integer runtimeMinutes,
            List<String> genres,
            List<String> cast,
            List<String> directors,
            List<String> languages,
            String productionHouse,
            String producer,
            String countryOfOrigin,
            List<String> contentTags,
            List<String> searchKeywords,
            List<String> advisories,
            List<String> audioTracks,
            String releaseDate,
            String badge,
            Boolean featured,
            Boolean trending,
            Boolean recommended,
            Boolean newRelease,
            Boolean top10,
            Boolean exclusive,
            Boolean premium,
            Boolean kidsSafe,
            String posterUrl,
            String backdropUrl,
            String landscapeUrl,
            String bannerUrl,
            String logoUrl,
            String mainVideoUrl,
            String videoUrl,
            String teaserUrl,
            String trailerUrl,
            String subtitlesUrl,
            String posterFrom,
            String posterTo,
            String backdropFrom,
            String backdropTo,
            String motif,
            String freePaid,
            String subscriptionPlan,
            String visibility,
            String publishStatus,
            String scheduledAt,
            String rentalPrice,
            String purchasePrice,
            String availabilityStart,
            String availabilityEnd,
            Integer seasonsCount,
            List<EpisodeInput> episodes,
            Long views,
            Map<String, Object> metadata) {
    }
}
