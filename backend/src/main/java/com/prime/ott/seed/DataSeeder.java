package com.prime.ott.seed;

import com.prime.ott.model.Episode;
import com.prime.ott.model.Title;
import com.prime.ott.repository.TitleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Populates the catalog on first start so the app is usable immediately.
 * Artwork is rendered procedurally by the client from the palette + motif fields,
 * so the demo ships with zero external image dependencies.
 */
@Component
@Order(1)
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final TitleRepository titleRepository;

    private static final List<String> VIDEOS = List.of(
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
            "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4"
    );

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

    private static final String[] MOTIFS = {
            "rings", "rays", "grid", "waves", "orbs", "prism", "eclipse", "noir", "dunes", "circuit"
    };

    @Override
    public void run(String... args) {
        if (titleRepository.count() > 0) {
            return;
        }

        List<Title> all = new ArrayList<>();

        all.add(series("the-last-meridian", "The Last Meridian", 2025, 8.7, 2,
                new String[]{"Sci-Fi", "Thriller", "Drama"},
                "Time is a coastline. Cross it.",
                "A cartographer of parallel timelines discovers that every map she draws erases someone she loves. As the meridians collapse, she must choose which version of history survives.",
                new String[]{"Mira Chen", "Daniel Okafor", "Elena Vasquez", "Kabir Shah"},
                "Nora Lindqvist", "ZINEFLIX ORIGINAL", true, 0, 0, 9_100_000, 12,
                new String[]{"The Signal", "Cartography", "Drift", "The Other Shore", "Collapse", "Meridian"}));

        all.add(movie("ironclad", "Ironclad", 2024, 8.1, "U/A 16+", 128,
                new String[]{"Action", "Thriller"},
                "One convoy. Nine hours. No rules.",
                "A disgraced convoy commander has one night to move a witness across a sealed city while every cartel in the district hunts them both.",
                new String[]{"Raghav Iyer", "Freya Nwosu", "Tomas Reyes"},
                "Arjun Rao", "ZINEFLIX ORIGINAL", true, 3, 1, 7_900_000, 30));

        all.add(movie("monsoon-letters", "Monsoon Letters", 2025, 8.4, "U/A 13+", 116,
                new String[]{"Drama", "Romance"},
                "Some letters arrive a lifetime late.",
                "Two strangers inherit the same seaside postbox and begin writing to each other, unaware that their families have been enemies for three generations.",
                new String[]{"Aarav Menon", "Zoya Rahman", "Ishaan Kapoor"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", true, 5, 2, 6_800_000, 9));

        all.add(series("neon-district", "Neon District", 2025, 8.9, 3,
                new String[]{"Crime", "Thriller", "Mystery"},
                "The city never turns its lights off. Neither do its ghosts.",
                "A night-shift detective patrols a district that legally does not exist, chasing a killer who only appears in the reflections of advertising screens.",
                new String[]{"Daniel Okafor", "Nora Lindqvist", "Arjun Rao", "Mira Chen"},
                "Kabir Shah", "ZINEFLIX ORIGINAL", true, 6, 3, 9_800_000, 4,
                new String[]{"Afterglow", "Signage", "The Long Exposure", "Static Bloom", "Night Market", "Lights Out"}));

        all.add(series("khaki-and-chrome", "Khaki & Chrome", 2024, 7.8, 1,
                new String[]{"Comedy", "Drama"},
                "Small town. Big engine. Zero plan.",
                "Three cousins inherit a failing garage and a very illegal motorcycle, and decide the only way out is to win a race nobody wants them in.",
                new String[]{"Raghav Iyer", "Zoya Rahman", "Tomas Reyes"},
                "Meera Bhatt", null, false, 8, 4, 3_200_000, 60,
                new String[]{"Pit Stop", "The Buyer", "Breakdown", "Full Throttle", "Checkered", "Home Run"}));

        all.add(movie("deepwater", "Deepwater", 2023, 7.9, "U/A 16+", 134,
                new String[]{"Thriller", "Mystery"},
                "At 4,000 metres, no one hears you lie.",
                "A deep-sea salvage crew surfaces with a black box that should have been destroyed, and the story it holds starts unravelling their own.",
                new String[]{"Elena Vasquez", "Ishaan Kapoor", "Freya Nwosu"},
                "Nora Lindqvist", null, false, 1, 5, 5_400_000, 120));

        all.add(series("solaris-rising", "Solaris Rising", 2025, 8.2, 1,
                new String[]{"Sci-Fi", "Action"},
                "The sun is failing. So is the crew.",
                "The first manned mission to reignite the sun discovers the previous crew did not die — they evolved.",
                new String[]{"Mira Chen", "Tomas Reyes", "Aarav Menon"},
                "Arjun Rao", "ZINEFLIX ORIGINAL", false, 4, 6, 4_900_000, 21,
                new String[]{"Ignition", "Corona", "The Long Dark", "Heliosphere", "Payload", "Daybreak"}));

        all.add(series("the-grand-bazaar", "The Grand Bazaar", 2024, 8.0, 2,
                new String[]{"Comedy", "Drama"},
                "Everything is negotiable. Especially family.",
                "Four generations run a spice stall in the city's oldest market, where a property developer's offer forces every secret onto the counter.",
                new String[]{"Zoya Rahman", "Kabir Shah", "Ishaan Kapoor", "Freya Nwosu"},
                "Meera Bhatt", null, false, 5, 7, 4_100_000, 45,
                new String[]{"Opening Bell", "Cardamom", "The Offer", "Weights & Measures", "Closing Time", "New Stock"}));

        all.add(movie("zero-hour-protocol", "Zero Hour Protocol", 2024, 7.6, "U/A 16+", 119,
                new String[]{"Action", "Crime"},
                "The heist starts in sixty minutes. So does the betrayal.",
                "A crew of specialists are hired to steal a prototype that does not exist, from a building that was demolished last year.",
                new String[]{"Raghav Iyer", "Daniel Okafor", "Nora Lindqvist"},
                "Arjun Rao", "NEW", false, 2, 8, 3_600_000, 18));

        all.add(movie("saffron-skies", "Saffron Skies", 2023, 8.5, "U/A 13+", 141,
                new String[]{"Drama", "Family"},
                "Home is a flavour you can't forget.",
                "A Michelin-starred chef returns to her village to settle her father's estate and finds his recipes are the only inheritance worth fighting for.",
                new String[]{"Zoya Rahman", "Aarav Menon", "Meera Bhatt"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", false, 8, 9, 7_200_000, 200));

        all.add(series("hollow-creek", "Hollow Creek", 2024, 7.7, 2,
                new String[]{"Horror", "Mystery"},
                "The woods remember every name.",
                "When a reservoir is drained, a town that was deliberately flooded in 1962 comes back up — including the people who never left.",
                new String[]{"Elena Vasquez", "Tomas Reyes", "Mira Chen"},
                "Nora Lindqvist", null, false, 3, 0, 3_400_000, 75,
                new String[]{"Low Water", "Foundations", "The Chapel", "Divers", "Names", "High Water"}));

        all.add(movie("paper-tigers", "Paper Tigers", 2025, 8.0, "U/A 13+", 108,
                new String[]{"Comedy", "Drama"},
                "Fake it until the bank calls.",
                "Two broke best friends invent a billionaire investor to save their startup, then have to produce him at the biggest pitch of the year.",
                new String[]{"Ishaan Kapoor", "Aarav Menon", "Freya Nwosu"},
                "Kabir Shah", "ZINEFLIX ORIGINAL", false, 10, 2, 3_900_000, 16));

        all.add(movie("velocity", "Velocity", 2025, 7.4, "U/A 16+", 124,
                new String[]{"Action", "Sport"},
                "Second place is the first loser.",
                "A street racer with a broken wrist gets one shot at the national circuit, driving a car nobody believes can finish a lap.",
                new String[]{"Tomas Reyes", "Raghav Iyer", "Nora Lindqvist"},
                "Arjun Rao", "NEW", false, 1, 3, 2_900_000, 7));

        all.add(movie("the-cartographer", "The Cartographer", 2023, 8.3, "U/A 13+", 137,
                new String[]{"Adventure", "Drama"},
                "Every map is a promise.",
                "In 1911, a surveyor is sent to map a valley that the locals insist moves, and finds the woman who has been mapping him for years.",
                new String[]{"Mira Chen", "Aarav Menon", "Daniel Okafor"},
                "Nora Lindqvist", null, false, 11, 4, 4_600_000, 320));

        all.add(series("midnight-local", "Midnight Local", 2025, 8.6, 1,
                new String[]{"Thriller", "Drama"},
                "The last train always has one more passenger.",
                "A night-shift ticket inspector notices that the same seven passengers board the 00:40 train every night — and one of them is about to be murdered.",
                new String[]{"Aarav Menon", "Zoya Rahman", "Kabir Shah", "Elena Vasquez"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", true, 6, 5, 6_100_000, 11,
                new String[]{"Platform 1", "The Seven", "Tickets", "Signal Failure", "Last Stop", "Terminus"}));

        all.add(series("atlas-unbound", "Atlas Unbound", 2024, 8.8, 2,
                new String[]{"Fantasy", "Adventure"},
                "The world was carried on someone's back. She quit.",
                "A demigod abandons her duty to hold up the sky, and the mortals below have ninety days to invent a new physics before it falls.",
                new String[]{"Freya Nwosu", "Raghav Iyer", "Mira Chen", "Tomas Reyes"},
                "Kabir Shah", "ZINEFLIX ORIGINAL", false, 3, 1, 8_400_000, 90,
                new String[]{"The Burden", "Groundfall", "New Physics", "The Council", "Weightless", "Skyline"}));

        all.add(movie("bitter-harvest", "Bitter Harvest", 2024, 7.9, "A", 126,
                new String[]{"Crime", "Drama"},
                "Every fortune has a first crime.",
                "A family of sugarcane farmers turns to smuggling during a drought, and discovers the price is paid in the next generation.",
                new String[]{"Raghav Iyer", "Zoya Rahman", "Ishaan Kapoor"},
                "Arjun Rao", null, false, 9, 8, 3_100_000, 150));

        all.add(movie("lunar-motel", "Lunar Motel", 2025, 7.5, "U/A 13+", 101,
                new String[]{"Sci-Fi", "Comedy"},
                "Vacancy: infinite.",
                "The worst motel on the moon gets its first guest in forty years, and he refuses to check out until he finishes his honeymoon alone.",
                new String[]{"Ishaan Kapoor", "Freya Nwosu", "Mira Chen"},
                "Nora Lindqvist", "NEW", false, 5, 2, 2_400_000, 5));

        all.add(series("the-quiet-fleet", "The Quiet Fleet", 2024, 8.4, 1,
                new String[]{"War", "Drama"},
                "The war ended. The ships didn't.",
                "A skeleton crew keeps a decommissioned fleet afloat for a peace treaty that may never be signed.",
                new String[]{"Daniel Okafor", "Elena Vasquez", "Aarav Menon"},
                "Nora Lindqvist", null, false, 0, 6, 5_000_000, 210,
                new String[]{"Mothball", "Watch", "Rations", "The Treaty", "Dry Dock", "Last Light"}));

        all.add(movie("fireline", "Fireline", 2025, 7.2, "U/A 16+", 112,
                new String[]{"Action", "Disaster"},
                "Run uphill. It's the only way out.",
                "A wildfire jumps the containment line and traps a crew of smokejumpers with a town that refused to evacuate.",
                new String[]{"Tomas Reyes", "Freya Nwosu", "Arjun Rao"},
                "Arjun Rao", "NEW", false, 8, 5, 2_100_000, 3));

        all.add(series("cobalt", "Cobalt", 2025, 8.5, 1,
                new String[]{"Thriller", "Mystery"},
                "Trust is a colour you can't see.",
                "A handler is reactivated to extract an asset who has forgotten which side she works for — or whether the mission is real.",
                new String[]{"Mira Chen", "Kabir Shah", "Daniel Okafor", "Zoya Rahman"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", false, 10, 7, 4_700_000, 14,
                new String[]{"Berlin Rules", "Dead Drop", "The Asset", "False Flag", "Handover", "Extraction"}));

        all.add(series("sunday-cricket-club", "Sunday Cricket Club", 2024, 8.1, 2,
                new String[]{"Comedy", "Sport"},
                "Eleven misfits. One Sunday. No talent.",
                "A retired coach assembles the worst cricket team in the district and accidentally starts a movement.",
                new String[]{"Ishaan Kapoor", "Raghav Iyer", "Aarav Menon", "Zoya Rahman"},
                "Kabir Shah", null, false, 2, 9, 3_800_000, 130,
                new String[]{"Team Photo", "Net Session", "The Ringer", "Rain Dance", "Final Over", "Trophy"}));

        all.add(movie("the-glass-house", "The Glass House", 2023, 8.2, "U/A 16+", 118,
                new String[]{"Mystery", "Drama"},
                "You can see everything. That's the problem.",
                "An architect designs a perfectly transparent home for a reclusive client, then realizes the glass was never meant to keep people out.",
                new String[]{"Elena Vasquez", "Mira Chen", "Tomas Reyes"},
                "Nora Lindqvist", null, false, 11, 7, 3_500_000, 260));

        all.add(movie("runaway-kite", "Runaway Kite", 2024, 7.8, "U", 96,
                new String[]{"Family", "Adventure"},
                "Hold the string. Let go of everything else.",
                "A brother and sister chase their grandfather's escaped kite across three states, meeting a country they never knew they belonged to.",
                new String[]{"Aarav Menon", "Zoya Rahman", "Meera Bhatt"},
                "Meera Bhatt", null, false, 4, 4, 2_800_000, 95));

        all.add(series("blackwater-bay", "Blackwater Bay", 2023, 8.3, 2,
                new String[]{"Crime", "Mystery"},
                "Every tide brings something back.",
                "A fishing town's economy depends on a wreck nobody is allowed to dive, until a body surfaces wearing the mayor's watch.",
                new String[]{"Daniel Okafor", "Elena Vasquez", "Raghav Iyer"},
                "Arjun Rao", null, false, 9, 0, 4_300_000, 300,
                new String[]{"Low Tide", "The Wreck", "Salvage", "The Mayor", "Undertow", "High Tide"}));

        all.add(series("studio-9", "Studio 9", 2025, 7.9, 1,
                new String[]{"Comedy", "Drama"},
                "Live in five. Ready or not.",
                "The chaotic final season of a failing sketch show, told entirely from the control room.",
                new String[]{"Ishaan Kapoor", "Freya Nwosu", "Kabir Shah"},
                "Meera Bhatt", null, false, 7, 8, 2_600_000, 25,
                new String[]{"Cold Open", "Live", "Cue Card", "Dead Air", "Syndication", "Finale"}));

        all.add(movie("the-arctic-line", "The Arctic Line", 2024, 8.0, "U/A 13+", 129,
                new String[]{"Thriller", "Adventure"},
                "The last train north is also the last chance.",
                "A telegraph operator must walk 300 kilometres of frozen track to stop a train carrying a passenger who must never arrive.",
                new String[]{"Elena Vasquez", "Tomas Reyes", "Freya Nwosu"},
                "Nora Lindqvist", "TOP 10", false, 0, 1, 4_800_000, 70));

        all.add(movie("gods-of-the-grain", "Gods of the Grain", 2023, 8.6, "U/A 16+", 152,
                new String[]{"Drama", "History"},
                "Empires rise on rice. And fall on it.",
                "A grain merchant becomes the most powerful person in a collapsing kingdom without ever holding a weapon.",
                new String[]{"Raghav Iyer", "Zoya Rahman", "Kabir Shah", "Meera Bhatt"},
                "Meera Bhatt", null, false, 8, 9, 5_600_000, 400));

        all.add(movie("pixel-hearts", "Pixel Hearts", 2025, 7.7, "U/A 13+", 104,
                new String[]{"Romance", "Comedy"},
                "Player two has entered the chat.",
                "Two rival game streamers are forced to co-host a tournament and discover they have been teammates in an online game for six years.",
                new String[]{"Freya Nwosu", "Ishaan Kapoor", "Aarav Menon"},
                "Kabir Shah", "NEW", false, 6, 2, 2_700_000, 2));

        all.add(movie("last-train-to-leh", "Last Train to Leh", 2025, 8.2, "U/A 13+", 121,
                new String[]{"Drama", "Adventure"},
                "Some journeys only go one way.",
                "A father and his estranged son take a doomed railway line to scatter ashes at the highest station in the world.",
                new String[]{"Aarav Menon", "Raghav Iyer", "Zoya Rahman"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", false, 11, 3, 3_300_000, 35));

        all.add(series("the-wardens-song", "The Warden's Song", 2024, 8.0, 1,
                new String[]{"Drama", "Music"},
                "Every prison has a choir. This one has a composer.",
                "A disgraced conductor is sent to run a prison music programme and finds the only orchestra that will still play his work.",
                new String[]{"Daniel Okafor", "Nora Lindqvist", "Freya Nwosu"},
                "Nora Lindqvist", null, false, 1, 6, 2_200_000, 180,
                new String[]{"Overture", "Rehearsal", "Sectionals", "Dress", "Performance", "Encore"}));

        all.add(movie("static", "Static", 2025, 7.3, "A", 99,
                new String[]{"Horror", "Thriller"},
                "Do not adjust your set.",
                "A late-night broadcast engineer starts receiving transmissions from a channel that went off air in 1987 — and it is broadcasting her apartment.",
                new String[]{"Mira Chen", "Tomas Reyes", "Elena Vasquez"},
                "Arjun Rao", null, false, 7, 0, 1_900_000, 6));

        titleRepository.saveAll(all);
    }

    private Title movie(String slug, String name, int year, double imdb, String maturity, int runtime,
                        String[] genres, String tagline, String synopsis, String[] cast, String director,
                        String badge, boolean featured, int palette, int motif, long views, int daysAgo) {
        String[] p = PALETTES[palette % PALETTES.length];
        return Title.builder()
                .id(UUID.randomUUID().toString())
                .slug(slug)
                .name(name)
                .type("MOVIE")
                .synopsis(synopsis)
                .tagline(tagline)
                .year(year)
                .maturityRating(maturity)
                .imdbRating(imdb)
                .runtimeMinutes(runtime)
                .genres(List.of(genres))
                .cast(List.of(cast))
                .directors(List.of(director))
                .languages(TitleLanguages.forSlug(slug))
                .badge(badge)
                .featured(featured)
                .posterFrom(p[0])
                .posterTo(p[1])
                .backdropFrom(p[2])
                .backdropTo(p[3])
                .motif(MOTIFS[motif % MOTIFS.length])
                .videoUrl(VIDEOS.get(palette % VIDEOS.size()))
                .trailerUrl(VIDEOS.get((palette + 3) % VIDEOS.size()))
                .seasonsCount(0)
                .views(views)
                .addedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS))
                .build();
    }

    private Title series(String slug, String name, int year, double imdb, int seasons,
                         String[] genres, String tagline, String synopsis, String[] cast, String director,
                         String badge, boolean featured, int palette, int motif, long views, int daysAgo,
                         String[] episodeNames) {
        String[] p = PALETTES[palette % PALETTES.length];
        List<Episode> episodes = new ArrayList<>();
        int global = 0;
        for (int season = 1; season <= seasons; season++) {
            for (int number = 1; number <= episodeNames.length; number++) {
                String episodeName = season == 1
                        ? episodeNames[number - 1]
                        : episodeNames[number - 1] + ", Part " + season;
                episodes.add(Episode.builder()
                        .id(UUID.randomUUID().toString())
                        .season(season)
                        .number(number)
                        .name(episodeName)
                        .synopsis(synopsis)
                        .runtimeMinutes(38 + (global % 17))
                        .videoUrl(VIDEOS.get((palette + global) % VIDEOS.size()))
                        .stillFrom(p[0])
                        .stillTo(p[1])
                        .build());
                global++;
            }
        }
        return Title.builder()
                .id(UUID.randomUUID().toString())
                .slug(slug)
                .name(name)
                .type("SERIES")
                .synopsis(synopsis)
                .tagline(tagline)
                .year(year)
                .maturityRating(imdb >= 8.5 ? "A" : "U/A 16+")
                .imdbRating(imdb)
                .runtimeMinutes(45)
                .genres(List.of(genres))
                .cast(List.of(cast))
                .directors(List.of(director))
                .languages(TitleLanguages.forSlug(slug))
                .badge(badge)
                .featured(featured)
                .posterFrom(p[0])
                .posterTo(p[1])
                .backdropFrom(p[2])
                .backdropTo(p[3])
                .motif(MOTIFS[motif % MOTIFS.length])
                .videoUrl(VIDEOS.get(palette % VIDEOS.size()))
                .trailerUrl(VIDEOS.get((palette + 3) % VIDEOS.size()))
                .seasonsCount(seasons)
                .episodes(episodes)
                .views(views)
                .addedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS))
                .build();
    }
}
