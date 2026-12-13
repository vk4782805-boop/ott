package com.prime.ott.service;

import com.prime.ott.dto.CatalogDtos;
import com.prime.ott.model.Title;
import com.prime.ott.repository.TitleRepository;
import com.prime.ott.repository.WatchlistRepository;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class CatalogService {

    /**
     * Genres that are considered appropriate for a kids profile. Titles carrying
     * at least one of these genres make up the kids catalogue.
     */
    private static final Set<String> KIDS_GENRES = Set.of(
            "family", "animation", "kids", "adventure", "comedy", "fantasy", "music", "sport");

    private final TitleRepository titleRepository;
    private final WatchlistRepository watchlistRepository;
    private final CatalogMapper mapper;

    public static boolean isKidFriendly(Title title) {
        if (title.getKidsSafe() != null) {
            return title.getKidsSafe();
        }
        String rating = title.getMaturityRating() == null ? "" : title.getMaturityRating().trim().toUpperCase();
        if (rating.equals("A") || rating.contains("18")) {
            return false;
        }
        return title.getGenres().stream()
                .filter(g -> g != null)
                .map(g -> g.toLowerCase())
                .anyMatch(KIDS_GENRES::contains);
    }

    /**
     * Content that should appear in any public listing: published (or scheduled
     * in the past), not private and not unlisted.
     */
    public static boolean isListable(Title title) {
        return isPublished(title) && !"UNLISTED".equalsIgnoreCase(title.getVisibility());
    }

    /**
     * Draft and private content is hidden. Scheduled content becomes visible
     * once its publish time passes. Legacy seeded titles (no status) publish.
     */
    public static boolean isPublished(Title title) {
        String status = title.getPublishStatus();
        String visibility = title.getVisibility();
        if ("PRIVATE".equalsIgnoreCase(visibility)) {
            return false;
        }
        if (status == null || status.isBlank() || "PUBLISHED".equalsIgnoreCase(status)) {
            return true;
        }
        if ("DRAFT".equalsIgnoreCase(status)) {
            return false;
        }
        if ("SCHEDULED".equalsIgnoreCase(status)) {
            return title.getScheduledAt() != null
                    && !title.getScheduledAt().isAfter(Instant.now());
        }
        return true;
    }

    /**
     * Strict separation: a kids profile sees only kid-safe titles, and a normal
     * profile sees only the non-kid titles. The two sets never overlap.
     */
    private List<Title> catalogue(boolean kids) {
        List<Title> all = titleRepository.findAll();
        return all.stream()
                .filter(CatalogService::isListable)
                .filter(t -> kids == isKidFriendly(t))
                .toList();
    }

    public List<CatalogDtos.Row> homeRows(boolean kids) {
        List<Title> all = catalogue(kids);
        List<CatalogDtos.Row> rows = new ArrayList<>();

        rows.add(row("featured", "Featured on Zineflix", "poster", all.stream().filter(Title::isFeatured).toList()));
        rows.add(row("originals", "Zineflix Originals", "poster",
                all.stream().filter(t -> "ZINEFLIX ORIGINAL".equalsIgnoreCase(t.getBadge())).toList()));

        List<Title> top10 = all.stream()
                .sorted(Comparator.comparingLong(Title::getViews).reversed())
                .limit(10)
                .toList();
        rows.add(row("top10", "Top 10 in India today", "top10", top10));

        rows.add(row("new", "New releases", "poster", all.stream()
                .sorted(Comparator.comparing(Title::getAddedAt).reversed())
                .limit(14)
                .toList()));

        rows.add(row("movies", "Blockbuster movies", "poster", all.stream()
                .filter(t -> "MOVIE".equals(t.getType()))
                .sorted(Comparator.comparingLong(Title::getViews).reversed())
                .toList()));

        rows.add(row("series", "Binge-worthy TV", "poster", all.stream()
                .filter(t -> "SERIES".equals(t.getType()))
                .sorted(Comparator.comparingDouble(Title::getImdbRating).reversed())
                .toList()));

        rows.add(row("acclaimed", "Critically acclaimed", "poster", all.stream()
                .filter(t -> t.getImdbRating() >= 8.3)
                .sorted(Comparator.comparingDouble(Title::getImdbRating).reversed())
                .toList()));

        rows.add(row("action", "Action & adventure", "poster", all.stream()
                .filter(t -> t.getGenres().contains("Action") || t.getGenres().contains("Adventure"))
                .toList()));

        rows.add(row("comedy", "Comedies to lighten the mood", "poster", all.stream()
                .filter(t -> t.getGenres().contains("Comedy"))
                .toList()));

        if (!kids) {
            rows.add(row("thriller", "Edge-of-your-seat thrillers", "poster", all.stream()
                    .filter(t -> t.getGenres().contains("Thriller") || t.getGenres().contains("Crime"))
                    .toList()));
        }

        return rows.stream().filter(r -> !r.items().isEmpty()).toList();
    }

    public List<CatalogDtos.TitleCard> heroTitles(boolean kids) {
        List<Title> featured = titleRepository.findByFeaturedTrue().stream()
                .filter(CatalogService::isListable)
                .filter(t -> kids == isKidFriendly(t))
                .toList();
        if (!featured.isEmpty()) {
            return featured.stream().map(mapper::toCard).toList();
        }
        // No featured titles for this mode, so fall back to the most watched titles
        // from the same (kids or non-kids) catalogue.
        return catalogue(kids).stream()
                .sorted(Comparator.comparingLong(Title::getViews).reversed())
                .limit(5)
                .map(mapper::toCard)
                .toList();
    }

    public CatalogDtos.Row browse(String type, String genre, String language, Integer year, String sort,
                                  int page, int size, boolean kids, String contentType) {
        List<Title> items = new ArrayList<>(catalogue(kids));
        if (contentType != null && !contentType.isBlank() && !"ALL".equalsIgnoreCase(contentType)) {
            items.removeIf(t -> t.getContentType() == null
                    || !t.getContentType().equalsIgnoreCase(contentType));
        }
        if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
            items.removeIf(t -> !t.getType().equalsIgnoreCase(type));
        }
        if (genre != null && !genre.isBlank() && !"All".equalsIgnoreCase(genre)) {
            items.removeIf(t -> t.getGenres().stream().noneMatch(g -> g.equalsIgnoreCase(genre)));
        }
        if (language != null && !language.isBlank() && !"All".equalsIgnoreCase(language)) {
            items.removeIf(t -> t.getLanguages().stream().noneMatch(l -> l.equalsIgnoreCase(language)));
        }
        if (year != null) {
            items.removeIf(t -> t.getYear() != year);
        }
        Comparator<Title> comparator = switch (sort == null ? "" : sort) {
            case "year" -> Comparator.comparingInt(Title::getYear).reversed();
            case "rating" -> Comparator.comparingDouble(Title::getImdbRating).reversed();
            case "az" -> Comparator.comparing(Title::getName);
            default -> Comparator.comparingLong(Title::getViews).reversed();
        };
        items.sort(comparator);
        int from = Math.max(0, page * size);
        int to = Math.min(items.size(), from + size);
        List<CatalogDtos.TitleCard> cards = from >= items.size()
                ? List.of()
                : items.subList(from, to).stream().map(mapper::toCard).toList();
        return new CatalogDtos.Row("browse", "Browse", "poster", cards);
    }

    public CatalogDtos.SearchResult search(String query, String type, int limit, boolean kids) {
        if (query == null || query.isBlank()) {
            return new CatalogDtos.SearchResult(List.of(), 0);
        }
        List<Title> results = titleRepository.search(query.trim(), PageRequest.of(0, Math.max(1, limit)))
                .stream()
                .filter(CatalogService::isListable)
                .filter(t -> kids == isKidFriendly(t))
                .toList();
        if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
            results = results.stream().filter(t -> t.getType().equalsIgnoreCase(type)).toList();
        }
        return new CatalogDtos.SearchResult(results.stream().map(mapper::toCard).toList(), results.size());
    }

    public List<Integer> years(boolean kids, String type) {
        return catalogue(kids).stream()
                .filter(t -> type == null || type.isBlank() || "ALL".equalsIgnoreCase(type)
                        || t.getType().equalsIgnoreCase(type))
                .map(Title::getYear)
                .distinct()
                .sorted(Comparator.reverseOrder())
                .toList();
    }

    public List<String> genres(boolean kids) {
        Set<String> genres = new LinkedHashSet<>();
        catalogue(kids).forEach(t -> genres.addAll(t.getGenres()));
        if (kids) {
            genres.removeIf(g -> {
                String key = g == null ? "" : g.toLowerCase();
                return !KIDS_GENRES.contains(key) && !key.equals("drama");
            });
        }
        return genres.stream().sorted().toList();
    }

    public List<CatalogDtos.LanguageOption> languages(boolean kids) {
        Map<String, Long> counts = new HashMap<>();
        catalogue(kids)
                .forEach(t -> t.getLanguages().forEach(l -> counts.merge(l, 1L, Long::sum)));
        return counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .map(e -> new CatalogDtos.LanguageOption(e.getKey(), e.getValue()))
                .toList();
    }

    public CatalogDtos.TitleDetail detail(String idOrSlug, String profileId) {
        Title title = findTitle(idOrSlug);
        if (!isPublished(title)) {
            throw ApiException.notFound("Title not found");
        }
        boolean inWatchlist = profileId != null && !profileId.isBlank()
                && watchlistRepository.existsByProfileIdAndTitleId(profileId, title.getId());
        return mapper.toDetail(title, inWatchlist);
    }

    public List<CatalogDtos.TitleCard> similar(String idOrSlug, int limit, boolean kids) {
        Title title = findTitle(idOrSlug);
        String genre = title.getGenres().isEmpty() ? "Drama" : title.getGenres().get(0);
        return titleRepository
                .findByGenresContainingAndIdNot(genre, title.getId(), PageRequest.of(0, Math.max(1, limit)))
                .stream()
                .filter(CatalogService::isListable)
                .filter(t -> kids == isKidFriendly(t))
                .map(mapper::toCard)
                .toList();
    }

    public Title findTitle(String idOrSlug) {
        return titleRepository.findById(idOrSlug)
                .or(() -> titleRepository.findBySlug(idOrSlug))
                .orElseThrow(() -> ApiException.notFound("Title not found"));
    }

    public void registerView(String idOrSlug) {
        Title title = findTitle(idOrSlug);
        title.setViews(title.getViews() + 1);
        titleRepository.save(title);
    }

    private CatalogDtos.Row row(String id, String title, String layout, List<Title> titles) {
        return new CatalogDtos.Row(id, title, layout, titles.stream().map(mapper::toCard).toList());
    }
}