package com.carenest.backend.controller;

import com.carenest.backend.dto.AuthResponseDto;
import com.carenest.backend.dto.LoginRequestDto;
import com.carenest.backend.dto.RegisterRequestDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.service.AuthService;
import jakarta.validation.Valid;
import jakarta.servlet.http.HttpServletRequest;
import com.carenest.backend.security.SignInThrottle;
import com.carenest.backend.security.BrowserSessionAuthentication;
import org.springframework.security.web.csrf.CsrfToken;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final SignInThrottle throttle;

    public AuthController(AuthService authService, SignInThrottle throttle) {
        this.authService = authService;
        this.throttle = throttle;
    }

    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> csrf(HttpServletRequest request) {
        if (!(request.getAttribute(CsrfToken.class.getName()) instanceof CsrfToken token)) {
            return ResponseEntity.notFound().build();
        }
        throttle.check("csrf", request.getRemoteAddr(), 180);
        return ResponseEntity.ok(Map.of("token", token.getToken()));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequestDto request, HttpServletRequest http) {
        throttle.check("register", http.getRemoteAddr(), 15);
        AuthResponseDto result = authService.registerPatient(request);
        BrowserSessionAuthentication.start(http, result.getUser().getId(), result.getUser().getEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto request, HttpServletRequest http) {
        throttle.check("login", http.getRemoteAddr(), 30);
        AuthResponseDto result = authService.login(request);
        BrowserSessionAuthentication.start(http, result.getUser().getId(), result.getUser().getEmail());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        BrowserSessionAuthentication.end(request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserSummaryDto> currentUser() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }
}
