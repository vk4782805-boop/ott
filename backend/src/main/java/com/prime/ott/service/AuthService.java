package com.prime.ott.service;

import com.prime.ott.config.JwtService;
import com.prime.ott.dto.AuthDtos;
import com.prime.ott.model.Profile;
import com.prime.ott.model.User;
import com.prime.ott.repository.UserRepository;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw ApiException.conflict("An account with this email already exists");
        }
        String name = request.name().trim();
        String firstName = name.contains(" ") ? name.substring(0, name.indexOf(' ')) : name;

        User user = User.builder()
                .name(name)
                .email(request.email().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .profiles(new ArrayList<>(List.of(Profile.builder()
                        .id(UUID.randomUUID().toString())
                        .name(firstName)
                        .avatar("0")
                        .kids(false)
                        .language("English")
                        .build())))
                .build();
        userRepository.save(user);
        return new AuthDtos.AuthResponse(jwtService.issue(user.getId(), user.getEmail()), toUser(user));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> ApiException.unauthorized("Incorrect email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Incorrect email or password");
        }
        return new AuthDtos.AuthResponse(jwtService.issue(user.getId(), user.getEmail()), toUser(user));
    }

    public AuthDtos.UserResponse me(String userId) {
        return toUser(requireUser(userId));
    }

    public User requireUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("Session expired, please sign in again"));
    }

    public AuthDtos.UserResponse toUser(User user) {
        List<AuthDtos.ProfileResponse> profiles = user.getProfiles().stream()
                .map(p -> new AuthDtos.ProfileResponse(p.getId(), p.getName(), p.getAvatar(), p.isKids(), p.getLanguage()))
                .toList();
        return new AuthDtos.UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPlan(), profiles, roleOf(user));
    }

    private String roleOf(User user) {
        return user.getRole() == null || user.getRole().isBlank() ? "USER" : user.getRole();
    }
}
