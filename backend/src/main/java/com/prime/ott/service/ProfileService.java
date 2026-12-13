package com.prime.ott.service;

import com.prime.ott.dto.AuthDtos;
import com.prime.ott.model.Profile;
import com.prime.ott.model.User;
import com.prime.ott.repository.UserRepository;
import com.prime.ott.web.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private static final int MAX_PROFILES = 4;

    private final UserRepository userRepository;
    private final AuthService authService;

    public List<AuthDtos.ProfileResponse> list(String userId) {
        return authService.toUser(authService.requireUser(userId)).profiles();
    }

    public AuthDtos.ProfileResponse add(String userId, AuthDtos.ProfileRequest request) {
        User user = authService.requireUser(userId);
        if (user.getProfiles().size() >= MAX_PROFILES) {
            throw ApiException.badRequest("You can have at most " + MAX_PROFILES + " profiles");
        }
        Profile profile = Profile.builder()
                .id(UUID.randomUUID().toString())
                .name(request.name().trim())
                .avatar(request.avatar() == null ? String.valueOf(user.getProfiles().size()) : request.avatar())
                .kids(Boolean.TRUE.equals(request.kids()))
                .language(request.language() == null ? "English" : request.language())
                .build();
        user.getProfiles().add(profile);
        userRepository.save(user);
        return new AuthDtos.ProfileResponse(profile.getId(), profile.getName(), profile.getAvatar(), profile.isKids(), profile.getLanguage());
    }

    public AuthDtos.ProfileResponse update(String userId, String profileId, AuthDtos.UpdateProfileRequest request) {
        User user = authService.requireUser(userId);
        Profile profile = find(user, profileId);
        if (request.name() != null && !request.name().isBlank()) {
            profile.setName(request.name().trim());
        }
        if (request.avatar() != null) {
            profile.setAvatar(request.avatar());
        }
        if (request.kids() != null) {
            profile.setKids(request.kids());
        }
        if (request.language() != null) {
            profile.setLanguage(request.language());
        }
        userRepository.save(user);
        return new AuthDtos.ProfileResponse(profile.getId(), profile.getName(), profile.getAvatar(), profile.isKids(), profile.getLanguage());
    }

    public void delete(String userId, String profileId) {
        User user = authService.requireUser(userId);
        if (user.getProfiles().size() <= 1) {
            throw ApiException.badRequest("You need at least one profile");
        }
        user.getProfiles().removeIf(p -> p.getId().equals(profileId));
        userRepository.save(user);
    }

    public Profile requireOwned(String userId, String profileId) {
        return find(authService.requireUser(userId), profileId);
    }

    private Profile find(User user, String profileId) {
        return user.getProfiles().stream()
                .filter(p -> p.getId().equals(profileId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Profile not found"));
    }
}