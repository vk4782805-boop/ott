package com.prime.ott.service;

import com.prime.ott.dto.CatalogDtos;
import com.prime.ott.dto.LibraryDtos;
import com.prime.ott.model.Progress;
import com.prime.ott.model.Title;
import com.prime.ott.model.WatchlistItem;
import com.prime.ott.repository.ProgressRepository;
import com.prime.ott.repository.TitleRepository;
import com.prime.ott.repository.WatchlistRepository;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LibraryService {

    private final ProgressRepository progressRepository;
    private final WatchlistRepository watchlistRepository;
    private final TitleRepository titleRepository;
    private final CatalogMapper mapper;
    private final ProfileService profileService;
    private final CatalogService catalogService;

    public List<CatalogDtos.ContinueItem> continueWatching(String userId, String profileId) {
        boolean kids = profileService.requireOwned(userId, profileId).isKids();
        List<CatalogDtos.ContinueItem> items = new ArrayList<>();
        for (Progress progress : progressRepository.findTop20ByProfileIdOrderByUpdatedAtDesc(profileId)) {
            if (progress.percent() >= 95) {
                continue;
            }
            Title title = titleRepository.findById(progress.getTitleId()).orElse(null);
            if (title == null || kids != CatalogService.isKidFriendly(title)) {
                continue;
            }
            CatalogDtos.EpisodeDto episode = title.getEpisodes().stream()
                    .filter(e -> e.getId().equals(progress.getEpisodeId()))
                    .findFirst()
                    .map(mapper::toEpisode)
                    .orElse(null);
            items.add(new CatalogDtos.ContinueItem(mapper.toCard(title), toDto(progress), episode));
        }
        return items;
    }

    public List<CatalogDtos.TitleCard> watchlist(String userId, String profileId) {
        boolean kids = profileService.requireOwned(userId, profileId).isKids();
        return watchlistRepository.findByProfileIdOrderByAddedAtDesc(profileId).stream()
                .map(item -> titleRepository.findById(item.getTitleId()).orElse(null))
                .filter(title -> title != null && kids == CatalogService.isKidFriendly(title))
                .map(mapper::toCard)
                .toList();
    }

    public LibraryDtos.WatchlistToggle toggleWatchlist(String userId, String profileId, String titleId) {
        profileService.requireOwned(userId, profileId);
        catalogService.findTitle(titleId);
        if (watchlistRepository.existsByProfileIdAndTitleId(profileId, titleId)) {
            watchlistRepository.deleteByProfileIdAndTitleId(profileId, titleId);
            return new LibraryDtos.WatchlistToggle(titleId, false);
        }
        watchlistRepository.save(WatchlistItem.builder()
                .userId(userId)
                .profileId(profileId)
                .titleId(titleId)
                .addedAt(Instant.now())
                .build());
        return new LibraryDtos.WatchlistToggle(titleId, true);
    }

    public LibraryDtos.ProgressDto saveProgress(String userId, LibraryDtos.ProgressRequest request) {
        profileService.requireOwned(userId, request.profileId());
        Title title = catalogService.findTitle(request.titleId());

        if (request.episodeId() != null && !request.episodeId().isBlank()) {
            title.getEpisodes().stream()
                    .filter(e -> e.getId().equals(request.episodeId()))
                    .findFirst()
                    .orElseThrow(() -> ApiException.badRequest("Unknown episode"));
        }

        int duration = Math.max(request.durationSeconds(), 1);
        int position = Math.min(Math.max(request.positionSeconds(), 0), duration);

        Progress progress = progressRepository
                .findByProfileIdAndTitleId(request.profileId(), request.titleId())
                .orElseGet(() -> Progress.builder()
                        .userId(userId)
                        .profileId(request.profileId())
                        .titleId(request.titleId())
                        .build());
        progress.setEpisodeId(request.episodeId());
        progress.setPositionSeconds(position);
        progress.setDurationSeconds(duration);
        progress.setUpdatedAt(Instant.now());
        progressRepository.save(progress);
        return toDto(progress);
    }

    public LibraryDtos.ProgressDto progressFor(String userId, String profileId, String titleId) {
        profileService.requireOwned(userId, profileId);
        return progressRepository.findByProfileIdAndTitleId(profileId, titleId)
                .map(this::toDto)
                .orElse(null);
    }

    public void clearProgress(String userId, String profileId, String titleId) {
        profileService.requireOwned(userId, profileId);
        progressRepository.deleteByProfileIdAndTitleId(profileId, titleId);
    }

    private LibraryDtos.ProgressDto toDto(Progress p) {
        return new LibraryDtos.ProgressDto(
                p.getTitleId(),
                p.getEpisodeId(),
                p.getPositionSeconds(),
                p.getDurationSeconds(),
                Math.round(p.percent() * 10d) / 10d,
                p.getUpdatedAt() == null ? null : p.getUpdatedAt().toString());
    }
}