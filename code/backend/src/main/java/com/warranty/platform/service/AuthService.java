package com.warranty.platform.service;

import com.warranty.platform.domain.Role;
import com.warranty.platform.domain.User;
import com.warranty.platform.dto.AuthDtos.AuthResponse;
import com.warranty.platform.dto.AuthDtos.LoginRequest;
import com.warranty.platform.dto.AuthDtos.RegisterRequest;
import com.warranty.platform.dto.UserDtos.UserResponse;
import com.warranty.platform.exception.ApiException;
import com.warranty.platform.repository.UserRepository;
import com.warranty.platform.security.CurrentUser;
import com.warranty.platform.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = normalizeEmail(req.email());
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("DUPLICATE_EMAIL", "An account with this email already exists");
        }
        User u = new User();
        u.setName(req.name().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        u.setRole(Role.CUSTOMER);
        u = users.save(u);
        return respond(u);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmail(normalizeEmail(req.email()))
                .filter(found -> encoder.matches(req.password(), found.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password"));
        return respond(u);
    }

    @Transactional(readOnly = true)
    public UserResponse me() {
        User u = users.findById(CurrentUser.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Account no longer exists"));
        return UserResponse.from(u);
    }

    private AuthResponse respond(User u) {
        return new AuthResponse(jwt.generate(u), jwt.expiresInSeconds(), UserResponse.from(u));
    }
}
