package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.AuthResponseDto;
import com.carenest.backend.dto.LoginRequestDto;
import com.carenest.backend.dto.RegisterRequestDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.PatientProfile;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.security.JwtService;
import com.carenest.backend.security.GoogleAccounts;
import com.carenest.backend.security.CredentialStamp;
import org.springframework.security.authentication.BadCredentialsException;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.env.Environment;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImplement implements AuthService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final ObjectProvider<JwtService> jwtService;
    private final boolean testBearer;
    private final boolean production;

    public AuthServiceImplement(UserRepository userRepository,
                                PatientProfileRepository patientProfileRepository,
                                PasswordEncoder passwordEncoder,
                                AuthenticationManager authenticationManager,
                                ObjectProvider<JwtService> jwtService, Environment environment) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.production = environment.matchesProfiles("production");
        this.testBearer = environment.matchesProfiles("test") && !environment.matchesProfiles("production")
                && environment.getProperty("carenest.auth.test-bearer", Boolean.class, true);
    }

    @Override
    @Transactional
    public AuthResponseDto registerPatient(RegisterRequestDto request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(Role.PATIENT);
        user.setActive(true);

        User saved = userRepository.save(user);

        PatientProfile profile = new PatientProfile();
        profile.setUser(saved);
        patientProfileRepository.save(profile);

        String token = testBearer ? jwtService.getObject().generateToken(new UserPrincipal(saved)) : null;
        return new AuthResponseDto(token, UserSummaryDto.from(saved), CredentialStamp.sha256(saved.getPasswordHash()));
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponseDto login(LoginRequestDto request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim(), request.getPassword())
        );
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        if (production && GoogleAccounts.privileged(principal.getRole())) {
            throw new BadCredentialsException("This account requires managed sign-in");
        }
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = testBearer ? jwtService.getObject().generateToken(principal) : null;
        return new AuthResponseDto(token, UserSummaryDto.from(user), CredentialStamp.sha256(principal.getPassword()));
    }

    @Override
    @Transactional(readOnly = true)
    public UserSummaryDto getCurrentUser() {
        UserPrincipal principal = SecurityUtils.getCurrentUser();
        User user = userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserSummaryDto.from(user);
    }
}
