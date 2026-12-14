package com.prime.ott.dto;

import java.util.List;

public final class CatalogDtos {

    private CatalogDtos() {
    }

    public record TitleCard(
            String id,
            String slug,
            String name,
            String type,
            int year,
            double imdbRating,
            String maturityRating,
            String badge,
            List<String> genres,
            int runtimeMinutes,
            int seasonsCount,
            String posterFrom,
            String posterTo,
            String backdropFrom,
            String backdropTo,
            String motif,
            String tagline,
            String posterUrl,
            String backdropUrl,
            String contentType,
            String subtitle,
            String bannerUrl,
            String landscapeUrl,
            String logoUrl,
            String trailerUrl) {
    }

    public record EpisodeDto(
            String id,
            int season,
            int number,
            String name,
            String synopsis,
            int runtimeMinutes,
            String videoUrl,
            String stillFrom,
            String stillTo,
            String stillUrl,
            String subtitle,
            String releaseDate,
            String subtitlesUrl) {
    }

    public record SeasonDto(int number, List<EpisodeDto> episodes) {
    }

    public record TitleDetail(
            String id,
            String slug,
            String name,
            String type,
            String synopsis,
            String tagline,
            int year,
            String maturityRating,
            double imdbRating,
            int runtimeMinutes,
            List<String> genres,
            List<String> cast,
            List<String> directors,
            List<String> languages,
            String badge,
            String posterFrom,
            String posterTo,
            String backdropFrom,
            String backdropTo,
            String motif,
            String videoUrl,
            String trailerUrl,
            int seasonsCount,
            List<SeasonDto> seasons,
            boolean inWatchlist,
            String posterUrl,
            String backdropUrl,
            String contentType,
            String subtitle,
            String bannerUrl,
            String landscapeUrl,
            String logoUrl,
            String subtitlesUrl) {
    }

    /** A single horizontal shelf on the home screen. */
    public record Row(
            String id,
            String title,
            String layout,
            List<TitleCard> items) {
    }

    public record ContinueItem(
            TitleCard title,
            LibraryDtos.ProgressDto progress,
            EpisodeDto episode) {
    }

    public record SearchResult(List<TitleCard> items, long total) {
    }

    /** A language chip on the home screen, with the number of titles available in it. */
    public record LanguageOption(String name, long count) {
    }
}
