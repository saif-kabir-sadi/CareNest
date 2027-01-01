package com.carenest.backend.controller;

import com.carenest.backend.security.SignInThrottle;
import com.carenest.backend.service.PasswordRecoveryService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;

@RestController
@RequestMapping("/api/v1/auth/recovery")
public class PasswordRecoveryController {
    private final PasswordRecoveryService recovery;
    private final SignInThrottle throttle;

    public PasswordRecoveryController(PasswordRecoveryService recovery, SignInThrottle throttle) {
        this.recovery = recovery;
        this.throttle = throttle;
    }

    record RecoveryRequest(@NotBlank @Email @Size(max = 150) String email) {}
    record ResetRequest(@NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token,
                        @NotBlank @Size(min = 12, max = 72) String password) {}

    @PostMapping
    public ResponseEntity<Void> request(@Valid @RequestBody RecoveryRequest payload, HttpServletRequest request) {
        throttle.check("password-recovery", request.getRemoteAddr(), 8);
        if (throttle.allow("password-recovery-email", payload.email().strip().toLowerCase(Locale.ROOT), 2)) {
            recovery.request(payload.email());
        }
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/reset")
    public ResponseEntity<Void> reset(@Valid @RequestBody ResetRequest payload, HttpServletRequest request) {
        throttle.check("password-reset", request.getRemoteAddr(), 12);
        recovery.reset(payload.token(), payload.password());
        return ResponseEntity.noContent().build();
    }
}
