package com.prime.ott.seed;

import java.util.List;
import java.util.Map;

/**
 * Curated audio-language metadata for the demo catalogue. Kept in one place so the
 * initial seed and the in-place migration for older databases stay in sync.
 */
public final class TitleLanguages {

    private TitleLanguages() {
    }

    private static final List<String> DEFAULT = List.of("English", "Hindi");

    private static final Map<String, List<String>> BY_SLUG = Map.ofEntries(
            Map.entry("the-last-meridian", List.of("Hindi", "English", "Tamil")),
            Map.entry("ironclad", List.of("Hindi", "English")),
            Map.entry("monsoon-letters", List.of("Malayalam", "Tamil", "Hindi")),
            Map.entry("neon-district", List.of("Hindi", "Kannada", "English")),
            Map.entry("khaki-and-chrome", List.of("Telugu", "Hindi")),
            Map.entry("deepwater", List.of("English", "Hindi", "Kannada")),
            Map.entry("solaris-rising", List.of("English", "Hindi")),
            Map.entry("the-grand-bazaar", List.of("Hindi", "Bengali", "Telugu")),
            Map.entry("zero-hour-protocol", List.of("Hindi", "Tamil")),
            Map.entry("saffron-skies", List.of("Telugu", "Hindi", "Tamil")),
            Map.entry("hollow-creek", List.of("English", "Hindi")),
            Map.entry("paper-tigers", List.of("Telugu", "Hindi")),
            Map.entry("velocity", List.of("Kannada", "Hindi", "Tamil")),
            Map.entry("the-cartographer", List.of("English", "Hindi")),
            Map.entry("midnight-local", List.of("Tamil", "Hindi")),
            Map.entry("atlas-unbound", List.of("English", "Hindi")),
            Map.entry("bitter-harvest", List.of("Telugu", "Marathi", "Hindi")),
            Map.entry("lunar-motel", List.of("English", "Hindi")),
            Map.entry("the-quiet-fleet", List.of("Tamil", "English")),
            Map.entry("fireline", List.of("Hindi", "English")),
            Map.entry("cobalt", List.of("English", "Hindi")),
            Map.entry("sunday-cricket-club", List.of("Telugu", "Tamil", "Hindi")),
            Map.entry("the-glass-house", List.of("Malayalam", "English")),
            Map.entry("runaway-kite", List.of("Hindi", "Tamil")),
            Map.entry("blackwater-bay", List.of("Malayalam", "Tamil")),
            Map.entry("studio-9", List.of("Marathi", "Hindi")),
            Map.entry("the-arctic-line", List.of("English", "Hindi")),
            Map.entry("gods-of-the-grain", List.of("Telugu", "Hindi", "Tamil")),
            Map.entry("pixel-hearts", List.of("English", "Hindi", "Telugu")),
            Map.entry("last-train-to-leh", List.of("Telugu", "Hindi")),
            Map.entry("the-wardens-song", List.of("Bengali", "Hindi", "English")),
            Map.entry("static", List.of("English", "Hindi")),
            Map.entry("the-final-whistle", List.of("English", "Hindi")),
            Map.entry("overtime", List.of("English", "Hindi", "Telugu")),
            Map.entry("ring-masters", List.of("Hindi", "English", "Tamil")),
            Map.entry("redline", List.of("English", "Hindi")),
            Map.entry("goal-line", List.of("Hindi", "Tamil", "Telugu")),
            Map.entry("court-kings", List.of("English", "Hindi", "Telugu")),
            Map.entry("the-great-derby", List.of("Hindi", "Tamil")),
            Map.entry("the-long-off", List.of("Hindi", "English", "Tamil")),
            Map.entry("third-period", List.of("English", "Hindi")),
            Map.entry("centre-court", List.of("English", "Hindi", "Telugu")),
            Map.entry("photo-finish", List.of("Hindi", "English"))
    );

    public static List<String> forSlug(String slug) {
        return BY_SLUG.getOrDefault(slug, DEFAULT);
    }
}
