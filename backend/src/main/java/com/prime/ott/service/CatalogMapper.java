package com.prime.ott.service;

import com.prime.ott.dto.CatalogDtos;
import com.prime.ott.model.Episode;
import com.prime.ott.model.Title;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Component
public class CatalogMapper {

    public CatalogDtos.TitleCard toCard(Title t) {
        return new CatalogDtos.TitleCard(
                t.getId(),
                t.getSlug(),
                t.getName(),
                t.getType(),
                t.getYear(),
                t.getImdbRating(),
                t.getMaturityRating(),
                t.getBadge(),
                t.getGenres(),
                t.getRuntimeMinutes(),
                t.getSeasonsCount(),
                t.getPosterFrom(),
                t.getPosterTo(),
                t.getBackdropFrom(),
                t.getBackdropTo(),
                t.getMotif(),
                t.getTagline(),
                t.getPosterUrl(),
                t.getBackdropUrl(),
                t.getContentType(),
                t.getSubtitle(),
                t.getBannerUrl(),
                t.getLandscapeUrl(),
                t.getLogoUrl(),
                DemoMedia.resolve(t.getTrailerUrl(), t.getSlug() + ":trailer"));
    }

    public CatalogDtos.EpisodeDto toEpisode(Episode e) {
        return new CatalogDtos.EpisodeDto(
                e.getId(),
                e.getSeason(),
                e.getNumber(),
                e.getName(),
                e.getSynopsis(),
                e.getRuntimeMinutes(),
                DemoMedia.resolve(e.getVideoUrl(), e.getId()),
                e.getStillFrom(),
                e.getStillTo(),
                e.getStillUrl(),
                e.getSubtitle(),
                e.getReleaseDate(),
                e.getSubtitlesUrl());
    }

    public CatalogDtos.TitleDetail toDetail(Title t, boolean inWatchlist) {
        Map<Integer, List<CatalogDtos.EpisodeDto>> bySeason = new TreeMap<>();
        for (Episode e : t.getEpisodes()) {
            bySeason.computeIfAbsent(e.getSeason(), k -> new ArrayList<>()).add(toEpisode(e));
        }
        List<CatalogDtos.SeasonDto> seasons = bySeason.entrySet().stream()
                .map(entry -> {
                    List<CatalogDtos.EpisodeDto> eps = entry.getValue();
                    eps.sort(Comparator.comparingInt(CatalogDtos.EpisodeDto::number));
                    return new CatalogDtos.SeasonDto(entry.getKey(), eps);
                })
                .toList();

        return new CatalogDtos.TitleDetail(
                t.getId(),
                t.getSlug(),
                t.getName(),
                t.getType(),
                t.getSynopsis(),
                t.getTagline(),
                t.getYear(),
                t.getMaturityRating(),
                t.getImdbRating(),
                t.getRuntimeMinutes(),
                t.getGenres(),
                t.getCast(),
                t.getDirectors(),
                t.getLanguages(),
                t.getBadge(),
                t.getPosterFrom(),
                t.getPosterTo(),
                t.getBackdropFrom(),
                t.getBackdropTo(),
                t.getMotif(),
                DemoMedia.resolve(t.getVideoUrl(), t.getSlug()),
                DemoMedia.resolve(t.getTrailerUrl(), t.getSlug() + ":trailer"),
                t.getSeasonsCount(),
                seasons,
                inWatchlist,
                t.getPosterUrl(),
                t.getBackdropUrl(),
                t.getContentType(),
                t.getSubtitle(),
                t.getBannerUrl(),
                t.getLandscapeUrl(),
                t.getLogoUrl(),
                t.getSubtitlesUrl());
    }
}
