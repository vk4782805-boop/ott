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
 * Adds the sports shelf to the catalogue. Runs after {@link DataSeeder} and only
 * inserts titles that are missing, so existing databases pick up the sports
 * content without being reset.
 *
 * <p>Kids-safe sports titles carry a kid genre and a U/U-A rating; the adult
 * sports titles are rated A so they never appear on a kids profile.</p>
 */
@Component
@Order(2)
@RequiredArgsConstructor
public class SportsSeeder implements CommandLineRunner {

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
        seed(movie("the-final-whistle", "The Final Whistle", 2024, 8.2, "A", 118,
                new String[]{"Drama", "Sport"},
                "The last ninety minutes belong to no one.",
                "A retiring referee is handed one last derby, the same fixture that ended his playing career, and both benches are counting on him to pick a side.",
                new String[]{"Raghav Iyer", "Tomas Reyes", "Elena Vasquez"},
                "Arjun Rao", "ZINEFLIX ORIGINAL", false, 1, 1, 4_200_000, 12));

        seed(series("overtime", "Overtime", 2025, 8.6, "A", 2,
                new String[]{"Drama", "Sport"},
                "Every second counts. Every secret costs.",
                "A struggling basketball franchise is bought by a hometown star who must choose between the team that made him and the city that still owns his name.",
                new String[]{"Daniel Okafor", "Aarav Menon", "Freya Nwosu", "Kabir Shah"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", false, 4, 2, 5_100_000, 8,
                new String[]{"Tip Off", "The Trade", "Fourth Quarter", "Buzzer", "Road Game", "Game Seven"}));

        seed(series("ring-masters", "Ring Masters", 2025, 8.4, "A", 1,
                new String[]{"Action", "Sport"},
                "Twelve rounds. One way out.",
                "A gym of forgotten fighters enters a cut-throat tournament run by the same promoter who buried their careers a decade ago.",
                new String[]{"Tomas Reyes", "Nora Lindqvist", "Ishaan Kapoor"},
                "Kabir Shah", "NEW", false, 0, 6, 3_600_000, 5,
                new String[]{"Weigh-In", "The Gym", "Southpaw", "Glass Jaw", "Title Fight", "Decision"}));

        seed(movie("redline", "Redline", 2023, 8.0, "A", 126,
                new String[]{"Action", "Sport"},
                "Win at any cost. Even your own.",
                "A test driver agrees to one illegal street race to keep her team alive, then discovers the finish line was moved before the flag ever dropped.",
                new String[]{"Elena Vasquez", "Raghav Iyer", "Daniel Okafor"},
                "Nora Lindqvist", null, false, 1, 9, 3_900_000, 40));

        seed(movie("the-long-off", "The Long Off", 2025, 8.3, "A", 132,
                new String[]{"Drama", "Sport"},
                "One ball can change everything.",
                "A washed-up opening batter returns to the club that released him for one final season, only to face the bowler who ended his career.",
                new String[]{"Raghav Iyer", "Daniel Okafor", "Elena Vasquez"},
                "Arjun Rao", "ZINEFLIX ORIGINAL", false, 8, 3, 4_600_000, 10));

        seed(series("third-period", "Third Period", 2024, 8.1, "A", 1,
                new String[]{"Drama", "Sport"},
                "The ice remembers every hit.",
                "A disgraced hockey captain joins a struggling club and must win back the locker room before the playoffs freeze them out.",
                new String[]{"Tomas Reyes", "Nora Lindqvist", "Ishaan Kapoor", "Zoya Rahman"},
                "Meera Bhatt", "ZINEFLIX ORIGINAL", false, 5, 0, 3_100_000, 18,
                new String[]{"Face Off", "Blue Line", "Power Play", "The Hit", "Overtime", "Final Buzzer"}));

        seed(series("centre-court", "Centre Court", 2025, 8.4, "A", 1,
                new String[]{"Drama", "Sport"},
                "Every point has a price.",
                "A qualifier from a small academy reaches the biggest stage in tennis and discovers her coach has been betting against her all along.",
                new String[]{"Elena Vasquez", "Aarav Menon", "Freya Nwosu"},
                "Kabir Shah", "NEW", false, 9, 5, 3_800_000, 7,
                new String[]{"Qualifiers", "First Round", "Tiebreak", "The Draw", "Semifinal", "Match Point"}));

        seed(movie("photo-finish", "Photo Finish", 2023, 7.9, "A", 110,
                new String[]{"Drama", "Sport"},
                "Won by a nose. Lost by a lifetime.",
                "A veteran jockey and an unproven horse chase one last derby, while the owner's ledger says the race was decided before the gates opened.",
                new String[]{"Nora Lindqvist", "Raghav Iyer", "Kabir Shah"},
                "Arjun Rao", null, false, 10, 7, 2_900_000, 30));

        seed(movie("goal-line", "Goal Line", 2024, 7.9, "U", 96,
                new String[]{"Family", "Sport"},
                "One team. One dream. One summer.",
                "A ragtag neighbourhood team gets one shot at the county cup, and their smallest player turns out to have the biggest plan.",
                new String[]{"Aarav Menon", "Zoya Rahman", "Meera Bhatt"},
                "Meera Bhatt", "NEW", false, 8, 1, 2_400_000, 6));

        seed(series("court-kings", "Court Kings", 2024, 8.0, "U/A 13+", 1,
                new String[]{"Comedy", "Sport"},
                "The underdogs are taking the court.",
                "A middle-school basketball squad with no height, no plays and no fear decides the season is theirs to lose.",
                new String[]{"Ishaan Kapoor", "Freya Nwosu", "Aarav Menon", "Zoya Rahman"},
                "Kabir Shah", null, false, 4, 4, 2_800_000, 20,
                new String[]{"Tryouts", "The Playbook", "Away Game", "Free Throws", "Playoffs", "The Final"}));

        seed(movie("the-great-derby", "The Great Derby", 2023, 7.8, "U", 104,
                new String[]{"Adventure", "Sport"},
                "Some races are won before the start.",
                "A stable hand and a stubborn pony sneak into the country's most famous race, and the whole valley shows up to cheer the pair nobody bet on.",
                new String[]{"Zoya Rahman", "Aarav Menon", "Kabir Shah"},
                "Nora Lindqvist", null, false, 2, 8, 2_100_000, 60));
    }

    private void seed(Title title) {
        if (titleRepository.findBySlug(title.getSlug()).isEmpty()) {
            titleRepository.save(title);
        }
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

    private Title series(String slug, String name, int year, double imdb, String maturity, int seasons,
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
                .maturityRating(maturity)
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
