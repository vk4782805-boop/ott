package com.prime.ott.web;

import com.prime.ott.dto.AuthDtos;
import com.prime.ott.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public List<AuthDtos.ProfileResponse> list(Authentication authentication) {
        return profileService.list(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AuthDtos.ProfileResponse create(Authentication authentication,
                                           @Valid @RequestBody AuthDtos.ProfileRequest request) {
        return profileService.add(authentication.getName(), request);
    }

    @PatchMapping("/{profileId}")
    public AuthDtos.ProfileResponse update(Authentication authentication,
                                           @PathVariable String profileId,
                                           @Valid @RequestBody AuthDtos.UpdateProfileRequest request) {
        return profileService.update(authentication.getName(), profileId, request);
    }

    @DeleteMapping("/{profileId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication authentication, @PathVariable String profileId) {
        profileService.delete(authentication.getName(), profileId);
    }
}