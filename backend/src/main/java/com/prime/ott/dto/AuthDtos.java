package com.prime.ott.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 60) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 72) String password) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }

    public record AuthResponse(String token, UserResponse user) {
    }

    public record UserResponse(
            String id,
            String name,
            String email,
            String plan,
            List<ProfileResponse> profiles,
            String role) {
    }

    public record ProfileResponse(
            String id,
            String name,
            String avatar,
            boolean kids,
            String language) {
    }

    public record ProfileRequest(
            @NotBlank @Size(max = 40) String name,
            String avatar,
            Boolean kids,
            String language) {
    }

    public record UpdateProfileRequest(
            @Size(max = 40) String name,
            String avatar,
            Boolean kids,
            String language) {
    }
}
