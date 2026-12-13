package com.prime.ott.seed;

import com.prime.ott.model.Title;
import com.prime.ott.repository.TitleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Applies the curated language metadata to a catalogue seeded by an earlier build,
 * so existing databases get language filtering without a reset.
 */
@Component
@Order(3)
@RequiredArgsConstructor
public class LanguageMigration implements CommandLineRunner {

    private final TitleRepository titleRepository;

    @Override
    public void run(String... args) {
        for (Title title : titleRepository.findAll()) {
            List<String> expected = TitleLanguages.forSlug(title.getSlug());
            if (!expected.equals(title.getLanguages())) {
                title.setLanguages(expected);
                titleRepository.save(title);
            }
        }
    }
}
