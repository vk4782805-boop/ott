package com.prime.ott.web;

import com.prime.ott.dto.CatalogDtos;
import com.prime.ott.dto.LibraryDtos;
import com.prime.ott.service.LibraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/library")
@RequiredArgsConstructor
public class LibraryController {

    private final LibraryService libraryService;

    @GetMapping("/continue")
    public List<CatalogDtos.ContinueItem> continueWatching(Authentication authentication,
                                                           @RequestParam String profileId) {
        return libraryService.continueWatching(authentication.getName(), profileId);
    }

    @GetMapping("/watchlist")
    public List<CatalogDtos.TitleCard> watchlist(Authentication authentication,
                                                 @RequestParam String profileId) {
        return libraryService.watchlist(authentication.getName(), profileId);
    }

    @PostMapping("/watchlist/{titleId}")
    public LibraryDtos.WatchlistToggle toggleWatchlist(Authentication authentication,
                                                       @RequestParam String profileId,
                                                       @PathVariable String titleId) {
        return libraryService.toggleWatchlist(authentication.getName(), profileId, titleId);
    }

    @GetMapping("/progress")
    public LibraryDtos.ProgressDto progress(Authentication authentication,
                                            @RequestParam String profileId,
                                            @RequestParam String titleId) {
        return libraryService.progressFor(authentication.getName(), profileId, titleId);
    }

    @PutMapping("/progress")
    public LibraryDtos.ProgressDto saveProgress(Authentication authentication,
                                                @Valid @RequestBody LibraryDtos.ProgressRequest request) {
        return libraryService.saveProgress(authentication.getName(), request);
    }

    @DeleteMapping("/progress")
    public void clearProgress(Authentication authentication,
                              @RequestParam String profileId,
                              @RequestParam String titleId) {
        libraryService.clearProgress(authentication.getName(), profileId, titleId);
    }
}
