package com.prime.ott.seed;

import com.prime.ott.model.Progress;
import com.prime.ott.model.Profile;
import com.prime.ott.model.Title;
import com.prime.ott.model.User;
import com.prime.ott.model.WatchlistItem;
import com.prime.ott.repository.ProgressRepository;
import com.prime.ott.repository.TitleRepository;
import com.prime.ott.repository.UserRepository;
import com.prime.ott.repository.WatchlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

/** Creates a ready-to-use demo account: demo@zineflix.test / demo1234 */
@Component
@Order(2)
@ConditionalOnProperty(name = "ott.demo.enabled", havingValue = "true")
@RequiredArgsConstructor
public class DemoAccountSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TitleRepository titleRepository;
    private final WatchlistRepository watchlistRepository;
    private final ProgressRepository progressRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.existsByEmailIgnoreCase("demo@zineflix.test")) {
            return;
        }
        User legacy = userRepository.findByEmailIgnoreCase("demo@prime.test").orElse(null);
        if (legacy != null) {
            legacy.setEmail("demo@zineflix.test");
            userRepository.save(legacy);
            return;
        }
        List<Profile> profiles = List.of(
                Profile.builder().id(UUID.randomUUID().toString()).name("Vijay").avatar("0").kids(false).language("English").build(),
                Profile.builder().id(UUID.randomUUID().toString()).name("Aanya").avatar("3").kids(false).language("Hindi").build()
        );
        User user = User.builder()
                .name("Vijay Kumar")
                .email("demo@zineflix.test")
                .passwordHash(passwordEncoder.encode("demo1234"))
                .profiles(new ArrayList<>(profiles))
                .createdAt(Instant.now().minus(90, ChronoUnit.DAYS))
                .build();
        userRepository.save(user);

        String profileId = profiles.get(0).getId();

        progressRepository.saveAll(List.of(
                        progress(user.getId(), profileId, "the-last-meridian", 0.42, 1, 900),
                        progress(user.getId(), profileId, "ironclad", 0.18, 0, 7200),
                        progress(user.getId(), profileId, "neon-district", 0.67, 2, 1500))
                .stream().filter(Objects::nonNull).toList());

        for (String slug : List.of("neon-district", "atlas-unbound", "the-cartographer", "monsoon-letters")) {
            titleRepository.findBySlug(slug).ifPresent(title -> watchlistRepository.save(WatchlistItem.builder()
                    .userId(user.getId())
                    .profileId(profileId)
                    .titleId(title.getId())
                    .addedAt(Instant.now().minus(3, ChronoUnit.DAYS))
                    .build()));
        }
    }

    private Progress progress(String userId, String profileId, String slug, double percent,
                              int episodeIndex, int positionSeconds) {
        Title title = titleRepository.findBySlug(slug).orElse(null);
        if (title == null) {
            return null;
        }
        String episodeId = title.getEpisodes().isEmpty()
                ? null
                : title.getEpisodes().get(Math.min(episodeIndex, title.getEpisodes().size() - 1)).getId();
        int duration = 5400;
        return Progress.builder()
                .userId(userId)
                .profileId(profileId)
                .titleId(title.getId())
                .episodeId(episodeId)
                .positionSeconds((int) (duration * percent))
                .durationSeconds(duration)
                .updatedAt(Instant.now().minus(positionSeconds / 60, ChronoUnit.MINUTES))
                .build();
    }
}
