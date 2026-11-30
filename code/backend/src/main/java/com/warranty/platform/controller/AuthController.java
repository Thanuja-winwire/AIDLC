package com.warranty.platform.controller;

import com.warranty.platform.dto.AuthDtos.AuthResponse;
import com.warranty.platform.dto.AuthDtos.LoginRequest;
import com.warranty.platform.dto.AuthDtos.RegisterRequest;
import com.warranty.platform.dto.UserDtos.UserResponse;
import com.warranty.platform.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    /** /api/auth/** is permitted by the filter chain, so authentication is enforced inside the service via CurrentUser. */
    @GetMapping("/me")
    public UserResponse me() {
        return auth.me();
    }
}
