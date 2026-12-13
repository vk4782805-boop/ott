package com.prime.ott.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public final class LibraryDtos {

    private LibraryDtos() {
    }

    public record ProgressRequest(
            @NotBlank String profileId,
            @NotBlank String titleId,
            String episodeId,
            @Min(0) int positionSeconds,
            @Min(0) int durationSeconds) {
    }

    public record ProgressDto(
            String titleId,
            String episodeId,
            int positionSeconds,
            int durationSeconds,
            double percent,
            String updatedAt) {
    }

    public record WatchlistToggle(String titleId, boolean inWatchlist) {
    }
}
