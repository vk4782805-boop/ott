package com.prime.ott.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "titles")
public class Title {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String slug;

    private String name;
    /** Public layout hint: MOVIE or SERIES. Derived from contentType. */
    private String type;
    /**
     * Full CMS type: MOVIE, SERIES, TV_SHOW, SPORTS, WILDLIFE, KIDS.
     */
    private String contentType;
    private String subtitle;
    private String synopsis;
    private String tagline;

    private int year;
    private String maturityRating;
    private double imdbRating;
    private int runtimeMinutes;

    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> genres = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "cast_data", columnDefinition = "jsonb")
    private List<String> cast = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> directors = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> languages = new ArrayList<>();

    /* ---- Basic CMS information ---- */
    private String productionHouse;
    private String producer;
    private String countryOfOrigin;

    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> contentTags = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> searchKeywords = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> advisories = new ArrayList<>();
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> audioTracks = new ArrayList<>();

    private String releaseDate;

    /* ---- Media ---- */
    private String mainVideoUrl;
    private String teaserUrl;
    private String landscapeUrl;
    private String bannerUrl;
    private String logoUrl;
    private String subtitlesUrl;

    /* ---- Classification ---- */
    private String ageRestriction;
    private String certification;

    /* ---- OTT display settings ---- */
    private Boolean trending;
    private Boolean recommended;
    private Boolean newRelease;
    private Boolean top10;
    private Boolean exclusive;
    private Boolean premium;

    private String freePaid;
    private String subscriptionPlan;
    private String visibility;
    private String publishStatus;
    private Instant scheduledAt;

    /* ---- Pricing ---- */
    private String rentalPrice;
    private String purchasePrice;
    private String availabilityStart;
    private String availabilityEnd;

    /**
     * Free-form category-specific details (sports, wildlife, kids, movie extras).
     * Stored as a sub-document so the dynamic form can evolve without a
     * migration for every new field.
     */
    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> metadata = new LinkedHashMap<>();

    /** e.g. ZINEFLIX ORIGINAL, NEW SEASON, TOP 10 */
    private String badge;
    private boolean featured;

    /**
     * Admin-controlled placement. {@code true} = kids profiles only,
     * {@code false} = normal profiles only, {@code null} = derive from rating
     * and genres (legacy seeded titles).
     */
    private Boolean kidsSafe;

    /** Artwork palette + motif, rendered procedurally by the client. */
    private String posterFrom;
    private String posterTo;
    private String backdropFrom;
    private String backdropTo;
    private String motif;

    /** Optional explicit artwork URLs supplied by the admin panel. */
    private String posterUrl;
    private String backdropUrl;

    private String videoUrl;
    private String trailerUrl;

    private int seasonsCount;

    @Builder.Default
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<Episode> episodes = new ArrayList<>();

    @Builder.Default
    private long views = 0;

    @Builder.Default
    private Instant addedAt = Instant.now();
}
