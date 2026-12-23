package com.tripcraft.backend;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(String name, String email, String password) {}
    public record LoginRequest(String email, String password) {}
    public record UserResponse(String id, String name, String email) {}
    public record AuthResponse(String token, UserResponse user) {}
}
