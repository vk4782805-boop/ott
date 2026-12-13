package com.prime.ott.seed;

import com.prime.ott.model.Title;
import com.prime.ott.model.User;
import com.prime.ott.repository.TitleRepository;
import com.prime.ott.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

/**
 * Rebrands data created by earlier builds so existing databases migrate in place:
 * title badges "PRIME ORIGINAL" become "ZINEFLIX ORIGINAL" and plan "PRIME" becomes "ZINEFLIX".
 */
@Component
@Order(0)
@RequiredArgsConstructor
public class BrandMigration implements CommandLineRunner {

    private final TitleRepository titleRepository;
    private final UserRepository userRepository;

    @Override
    public void run(String... args) {
        for (Title title : titleRepository.findAll()) {
            if ("PRIME ORIGINAL".equalsIgnoreCase(title.getBadge())) {
                title.setBadge("ZINEFLIX ORIGINAL");
                titleRepository.save(title);
            }
        }
        for (User user : userRepository.findAll()) {
            if ("PRIME".equalsIgnoreCase(user.getPlan())) {
                user.setPlan("ZINEFLIX");
                userRepository.save(user);
            }
        }
    }
}
