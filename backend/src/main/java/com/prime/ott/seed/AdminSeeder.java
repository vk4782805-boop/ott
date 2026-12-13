package com.prime.ott.seed;

import com.prime.ott.model.User;
import com.prime.ott.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

/**
 * Ensures the hidden admin console always has a working account.
 *
 * <p>The account is not linked from the public UI; the panel lives at
 * {@code /admin} and is protected by a role claim in the JWT.</p>
 */
@Component
@Order(4)
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    @Value("${admin.auth.email}")
    private String adminEmail;
    @Value("${admin.auth.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        User admin = userRepository.findByEmailIgnoreCase(adminEmail)
                .orElseGet(() -> User.builder()
                        .name("Administrator")
                        .email(adminEmail)
                        .profiles(new ArrayList<>())
                        .build());

        admin.setName("Administrator");
        admin.setRole("ADMIN");
        if (admin.getProfiles() == null) {
            admin.setProfiles(new ArrayList<>());
        }
        // Keep the documented demo credentials usable, but do not re-hash the
        // password on every boot when it already matches.
        if (admin.getPasswordHash() == null
                || !passwordEncoder.matches(adminPassword, admin.getPasswordHash())) {
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        }
        userRepository.save(admin);
    }
}
