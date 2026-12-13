package com.prime.ott.service;

import com.prime.ott.config.JwtService;
import com.prime.ott.dto.AdminDtos;
import com.prime.ott.model.Episode;
import com.prime.ott.model.Title;
import com.prime.ott.model.User;
import com.prime.ott.repository.TitleRepository;
import com.prime.ott.repository.UserRepository;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    public static final Set<String> CONTENT_TYPES = Set.of(
            "MOVIE", "SERIES", "TV_SHOW", "SPORTS", "WILDLIFE", "KIDS");

    private static final Set<String> SERIES_LIKE = Set.of("SERIES", "TV_SHOW", "KIDS");
    private static final Set<String> STATUSES = Set.of("DRAFT", "PUBLISHED", "SCHEDULED");
    private static final Set<String> VISIBILITIES = Set.of("PUBLIC", "PRIVATE", "UNLISTED");
    private static final Set<String> REMOVED_METADATA_KEYS = Set.of(
            "anime",
            "animationtype",
            "cartoonname",
            "documentary",
            "documentaryduration",
            "educationalcategory",
            "educationalvideo",
            "liveevent",
            "liverecorded",
            "shortfilm");

    private static final List<String> MOTIFS = List.of(
            "rings", "rays", "grid", "waves", "orbs", "prism", "eclipse", "noir", "dunes", "circuit");

    /** poster-from, poster-to, backdrop-from, backdrop-to */
    private static final String[][] PALETTES = {
            {"#0A1B33", "#1B4B7A", "#050B18", "#12365C"},
            {"#2B0A0A", "#7C1F1F", "#120404", "#4A1111"},
            {"#07281F", "#0F7057", "#040F0B", "#0B4A3A"},
            {"#180A2E", "#50208A", "#08040F", "#2C1250"},
            {"#2A1700", "#8A5500", "#120A00", "#5C3900"},
            {"#001C2E", "#00698A", "#000A12", "#004B63"},
            {"#2D091E", "#8A1F5C", "#12040C", "#5C1440"},
            {"#101014", "#3A3A46", "#060608", "#22222A"},
            {"#2E1200", "#B45309", "#150800", "#7A3806"},
            {"#081D2B", "#0E5C7A", "#030D14", "#0A3E54"},
            {"#1C0B2E", "#6B2E9E", "#0A0412", "#3F1B60"},
            {"#0B2424", "#146B6B", "#041111", "#0C4A4A"}
    };

    public static final String DEFAULT_VIDEO =
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
    public static final String DEFAULT_TRAILER =
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
    private static final String DEFAULT_CERTIFICATION = "U/A 16+";

    private final UserRepository userRepository;
    private final TitleRepository titleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AdminDtos.LoginResponse login(AdminDtos.LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Incorrect email or password"));
        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw ApiException.unauthorized("This account does not have admin access");
        }
        if (user.getPasswordHash() == null
                || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Incorrect email or password");
        }
        return new AdminDtos.LoginResponse(
                jwtService.issue(user.getId(), user.getEmail(), "ADMIN"),
                user.getEmail(),
                user.getName());
    }

    public List<Title> list() {
        return titleRepository.findAll().stream()
                .sorted(Comparator.comparing(Title::getAddedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    public List<AdminDtos.UserSummary> listUsers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(User::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .map(user -> new AdminDtos.UserSummary(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole() == null ? "USER" : user.getRole(),
                        user.getPlan(),
                        user.getCreatedAt() == null ? null : user.getCreatedAt().toString(),
                        user.getProfiles() == null
                                ? List.of()
                                : user.getProfiles().stream()
                                        .map(profile -> new AdminDtos.ProfileSummary(
                                                profile.getId(),
                                                profile.getName(),
                                                profile.getAvatar(),
                                                profile.isKids(),
                                                profile.getLanguage()))
                                        .toList()))
                .toList();
    }

    public Title get(String idOrSlug) {
        return requireTitle(idOrSlug);
    }

    public Title create(AdminDtos.TitleInput input) {
        Title title = Title.builder()
                .id(UUID.randomUUID().toString())
                .addedAt(Instant.now())
                .views(input.views() == null ? 0 : Math.max(0, input.views()))
                .build();
        apply(title, input);
        title.setSlug(resolveSlug(desiredSlug(input), null));
        titleRepository.save(title);
        return title;
    }

    public Title update(String idOrSlug, AdminDtos.TitleInput input) {
        Title title = requireTitle(idOrSlug);
        apply(title, input);
        title.setSlug(resolveSlug(desiredSlug(input), title.getId()));
        titleRepository.save(title);
        return title;
    }

    public Title setStatus(String idOrSlug, AdminDtos.StatusRequest request) {
        Title title = requireTitle(idOrSlug);
        String status = normalizeEnum(request.status(), STATUSES, "DRAFT");
        if ("SCHEDULED".equals(status)) {
            Instant when = parseInstant(request.scheduledAt());
            if (when == null) {
                throw ApiException.badRequest("A scheduled publish date and time is required");
            }
            title.setScheduledAt(when);
        }
        title.setPublishStatus(status);
        titleRepository.save(title);
        return title;
    }

    public void delete(String idOrSlug) {
        titleRepository.delete(requireTitle(idOrSlug));
    }

    private void apply(Title title, AdminDtos.TitleInput input) {
        String contentType = normalizeContentType(input.contentType());
        String slugSeed = isBlank(input.slug()) ? input.name() : input.slug();
        String[] palette = PALETTES[Math.floorMod(slugSeed.hashCode(), PALETTES.length)];

        title.setName(input.name().trim());
        title.setContentType(contentType);
        title.setSubtitle(trimToNull(input.subtitle()));
        title.setSynopsis(trimToNull(input.synopsis()));
        title.setTagline(trimToNull(input.tagline()));
        title.setYear(resolveYear(input));
        title.setReleaseDate(trimToNull(input.releaseDate()));

        String certification = firstNonBlank(input.certification(), input.maturityRating(), DEFAULT_CERTIFICATION);
        title.setCertification(certification);
        title.setMaturityRating(certification);
        title.setAgeRestriction(isBlank(input.ageRestriction())
                ? deriveAgeRestriction(certification)
                : input.ageRestriction().trim());

        double rating = input.imdbRating() == null ? 0 : input.imdbRating();
        title.setImdbRating(Math.max(0, Math.min(10, rating)));
        title.setRuntimeMinutes(input.runtimeMinutes() == null ? 0 : Math.max(0, input.runtimeMinutes()));

        List<String> genres = cleanList(input.genres());
        addGenre(genres, genreFor(contentType));
        title.setGenres(genres);

        title.setCast(cleanList(input.cast()));
        title.setDirectors(cleanList(input.directors()));
        List<String> languages = cleanList(input.languages());
        title.setLanguages(languages.isEmpty() ? List.of("English") : languages);

        title.setProductionHouse(trimToNull(input.productionHouse()));
        title.setProducer(trimToNull(input.producer()));
        title.setCountryOfOrigin(trimToNull(input.countryOfOrigin()));
        title.setContentTags(cleanList(input.contentTags()));
        title.setSearchKeywords(cleanList(input.searchKeywords()));
        title.setAdvisories(cleanList(input.advisories()));
        title.setAudioTracks(cleanList(input.audioTracks()));

        title.setBadge(trimToNull(input.badge()));
        title.setFeatured(Boolean.TRUE.equals(input.featured()));
        title.setTrending(Boolean.TRUE.equals(input.trending()));
        title.setRecommended(Boolean.TRUE.equals(input.recommended()));
        title.setNewRelease(Boolean.TRUE.equals(input.newRelease()));
        title.setTop10(Boolean.TRUE.equals(input.top10()));
        title.setExclusive(Boolean.TRUE.equals(input.exclusive()));
        title.setPremium(Boolean.TRUE.equals(input.premium()));
        title.setKidsSafe("KIDS".equals(contentType) ? Boolean.TRUE : input.kidsSafe());

        title.setPosterUrl(trimToNull(input.posterUrl()));
        title.setBannerUrl(trimToNull(input.bannerUrl()));
        title.setLandscapeUrl(trimToNull(input.landscapeUrl()));
        title.setLogoUrl(trimToNull(input.logoUrl()));
        title.setBackdropUrl(firstNonBlank(input.backdropUrl(), input.bannerUrl(), input.landscapeUrl()));

        title.setPosterFrom(colorOr(input.posterFrom(), palette[0]));
        title.setPosterTo(colorOr(input.posterTo(), palette[1]));
        title.setBackdropFrom(colorOr(input.backdropFrom(), palette[2]));
        title.setBackdropTo(colorOr(input.backdropTo(), palette[3]));
        title.setMotif(input.motif() != null && MOTIFS.contains(input.motif())
                ? input.motif()
                : MOTIFS.get(Math.floorMod(slugSeed.hashCode(), MOTIFS.size())));

        String mainVideo = firstNonBlank(input.mainVideoUrl(), input.videoUrl(), DEFAULT_VIDEO);
        title.setMainVideoUrl(mainVideo);
        title.setVideoUrl(mainVideo);
        title.setTeaserUrl(trimToNull(input.teaserUrl()));
        title.setTrailerUrl(firstNonBlank(input.trailerUrl(), DEFAULT_TRAILER));
        title.setSubtitlesUrl(trimToNull(input.subtitlesUrl()));

        String freePaid = normalizeEnum(input.freePaid(), Set.of("FREE", "PREMIUM"), "FREE");
        title.setFreePaid(freePaid);
        title.setPremium(Boolean.TRUE.equals(title.getPremium()) || "PREMIUM".equals(freePaid));
        title.setSubscriptionPlan(trimToNull(input.subscriptionPlan()));
        title.setVisibility(normalizeEnum(input.visibility(), VISIBILITIES, "PUBLIC"));
        String status = normalizeEnum(input.publishStatus(), STATUSES, "PUBLISHED");
        title.setPublishStatus(status);
        title.setScheduledAt(parseInstant(input.scheduledAt()));
        if ("SCHEDULED".equals(status) && title.getScheduledAt() == null) {
            throw ApiException.badRequest("A scheduled publish date and time is required");
        }
        title.setRentalPrice(trimToNull(input.rentalPrice()));
        title.setPurchasePrice(trimToNull(input.purchasePrice()));
        title.setAvailabilityStart(trimToNull(input.availabilityStart()));
        title.setAvailabilityEnd(trimToNull(input.availabilityEnd()));

        title.setMetadata(sanitizeMetadata(input.metadata()));

        if (input.views() != null) {
            title.setViews(Math.max(0, input.views()));
        }

        List<AdminDtos.EpisodeInput> episodeInputs = input.episodes();
        boolean hasEpisodes = episodeInputs != null && !episodeInputs.isEmpty();
        boolean seriesLike = SERIES_LIKE.contains(contentType)
                || ("SPORTS".equals(contentType) && hasEpisodes);
        if (seriesLike) {
            List<Episode> episodes = buildEpisodes(episodeInputs, title.getPosterFrom(), title.getPosterTo());
            title.setEpisodes(episodes);
            int derivedSeasons = episodes.stream().mapToInt(Episode::getSeason).max().orElse(0);
            int requestedSeasons = input.seasonsCount() == null ? 0 : Math.max(0, input.seasonsCount());
            title.setSeasonsCount(Math.max(requestedSeasons, derivedSeasons));
            title.setType("SERIES");
        } else {
            title.setEpisodes(new ArrayList<>());
            title.setSeasonsCount(0);
            title.setType("MOVIE");
        }
    }

    private List<Episode> buildEpisodes(List<AdminDtos.EpisodeInput> inputs,
                                        String stillFrom,
                                        String stillTo) {
        if (inputs == null || inputs.isEmpty()) {
            return new ArrayList<>();
        }
        List<Episode> episodes = new ArrayList<>();
        int nextNumber = 1;
        for (AdminDtos.EpisodeInput input : inputs) {
            if (input == null) {
                continue;
            }
            int season = input.season() == null || input.season() < 1 ? 1 : input.season();
            int number = input.number() == null || input.number() < 1 ? nextNumber : input.number();
            nextNumber = number + 1;
            episodes.add(Episode.builder()
                    .id(isBlank(input.id()) ? UUID.randomUUID().toString() : input.id())
                    .season(season)
                    .number(number)
                    .name(isBlank(input.name()) ? "Episode " + number : input.name().trim())
                    .subtitle(trimToNull(input.subtitle()))
                    .synopsis(trimToNull(input.synopsis()))
                    .runtimeMinutes(input.runtimeMinutes() == null ? 45 : Math.max(1, input.runtimeMinutes()))
                    .videoUrl(firstNonBlank(input.videoUrl(), DEFAULT_VIDEO))
                    .releaseDate(trimToNull(input.releaseDate()))
                    .subtitlesUrl(trimToNull(input.subtitlesUrl()))
                    .stillFrom(colorOr(input.stillFrom(), stillFrom))
                    .stillTo(colorOr(input.stillTo(), stillTo))
                    .stillUrl(trimToNull(input.stillUrl()))
                    .build());
        }
        episodes.sort(Comparator.comparingInt(Episode::getSeason).thenComparingInt(Episode::getNumber));
        return episodes;
    }

    private int resolveYear(AdminDtos.TitleInput input) {
        if (input.year() != null && input.year() >= 1888) {
            return input.year();
        }
        String releaseDate = trimToNull(input.releaseDate());
        if (releaseDate != null && releaseDate.length() >= 4) {
            try {
                int parsed = Integer.parseInt(releaseDate.substring(0, 4));
                if (parsed >= 1888) {
                    return parsed;
                }
            } catch (NumberFormatException ignored) {
                // fall through
            }
        }
        return LocalDate.now().getYear();
    }

    private String normalizeContentType(String contentType) {
        String normalized = contentType == null ? "" : contentType
                .trim()
                .toUpperCase(Locale.ROOT)
                .replace(' ', '_')
                .replace('-', '_');
        if (normalized.isBlank()) {
            return "MOVIE";
        }
        if (!CONTENT_TYPES.contains(normalized)) {
            throw ApiException.badRequest("Unsupported content type: " + contentType);
        }
        return normalized;
    }

    private LinkedHashMap<String, Object> sanitizeMetadata(Map<String, Object> metadata) {
        LinkedHashMap<String, Object> sanitized = new LinkedHashMap<>();
        if (metadata == null) {
            return sanitized;
        }
        metadata.forEach((key, value) -> {
            if (key != null
                    && !REMOVED_METADATA_KEYS.contains(normalizeMetadataKey(key))) {
                sanitized.put(key, value);
            }
        });
        return sanitized;
    }

    private String normalizeMetadataKey(String key) {
        return key.trim()
                .toLowerCase(Locale.ROOT)
                .replace("_", "")
                .replace("-", "")
                .replace(" ", "");
    }

    private String genreFor(String contentType) {
        return switch (contentType) {
            case "SPORTS" -> "Sport";
            case "WILDLIFE" -> "Wildlife";
            case "KIDS" -> "Kids";
            default -> null;
        };
    }

    private void addGenre(List<String> genres, String genre) {
        if (genre == null) {
            return;
        }
        boolean present = genres.stream().anyMatch(g -> g.equalsIgnoreCase(genre));
        if (!present) {
            genres.add(0, genre);
        }
    }

    private String deriveAgeRestriction(String certification) {
        String c = certification == null ? "" : certification.trim().toUpperCase(Locale.ROOT);
        if (c.equals("A") || c.contains("18")) return "18+";
        if (c.contains("16")) return "16+";
        if (c.contains("13")) return "13+";
        if (c.contains("7")) return "7+";
        return "All Ages";
    }

    private String normalizeEnum(String value, Set<String> allowed, String fallback) {
        String normalized = value == null ? "" : value.trim().toUpperCase(Locale.ROOT).replace(' ', '_').replace('-', '_');
        return allowed.contains(normalized) ? normalized : fallback;
    }

    private Instant parseInstant(String value) {
        if (isBlank(value)) {
            return null;
        }
        String trimmed = value.trim();
        try {
            return Instant.parse(trimmed);
        } catch (DateTimeParseException ignored) {
            // try local date-time without zone
        }
        try {
            return LocalDateTime.parse(trimmed).atZone(ZoneId.systemDefault()).toInstant();
        } catch (DateTimeParseException ignored) {
            // try date only
        }
        try {
            return LocalDate.parse(trimmed).atStartOfDay(ZoneId.systemDefault()).toInstant();
        } catch (DateTimeParseException ignored) {
            return null;
        }
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (!isBlank(value)) {
                return value.trim();
            }
        }
        return null;
    }

    private Title requireTitle(String idOrSlug) {
        return titleRepository.findById(idOrSlug)
                .or(() -> titleRepository.findBySlug(idOrSlug))
                .orElseThrow(() -> ApiException.notFound("Title not found"));
    }

    private String desiredSlug(AdminDtos.TitleInput input) {
        return isBlank(input.slug()) ? input.name() : input.slug();
    }

    private String resolveSlug(String desired, String excludeId) {
        String base = slugify(desired);
        String candidate = base;
        int suffix = 2;
        while (true) {
            Optional<Title> existing = titleRepository.findBySlug(candidate);
            if (existing.isEmpty() || (excludeId != null && excludeId.equals(existing.get().getId()))) {
                return candidate;
            }
            candidate = base + "-" + suffix++;
        }
    }

    private String slugify(String value) {
        String slug = value == null ? "" : value
                .trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
        return slug.isBlank() ? "title-" + System.currentTimeMillis() : slug;
    }

    private List<String> cleanList(List<String> values) {
        if (values == null) {
            return new ArrayList<>();
        }
        Map<String, String> unique = new LinkedHashMap<>();
        for (String value : values) {
            if (value == null || value.isBlank()) {
                continue;
            }
            String trimmed = value.trim();
            unique.putIfAbsent(trimmed.toLowerCase(Locale.ROOT), trimmed);
        }
        return new ArrayList<>(unique.values());
    }

    private String colorOr(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim();
    }

    private String trimToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
