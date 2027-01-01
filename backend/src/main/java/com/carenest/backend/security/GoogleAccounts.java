package com.carenest.backend.security;

import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.model.PatientProfile;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class GoogleAccounts {
    private final UserRepository users;
    private final PatientProfileRepository profiles;
    private final PasswordEncoder passwords;
    private final String workspaceDomain;
    private final boolean production;

    public GoogleAccounts(UserRepository users, PatientProfileRepository profiles, PasswordEncoder passwords,
                          @Value("${GOOGLE_WORKSPACE_DOMAIN:}") String workspaceDomain, Environment environment) {
        this.users = users;
        this.profiles = profiles;
        this.passwords = passwords;
        this.workspaceDomain = workspaceDomain.strip().toLowerCase(Locale.ROOT);
        this.production = environment.matchesProfiles("production");
    }

    @Transactional
    public User complete(OidcUser google, Long linkUserId) {
        String subject = google.getSubject();
        String hostedDomain = google.getIdToken().getClaimAsString("hd");
        String email = google.getEmail();
        if (subject == null || subject.isBlank() || subject.length() > 255 || email == null || email.isBlank()
                || email.length() > 150 || !Boolean.TRUE.equals(google.getIdToken().getClaimAsBoolean("email_verified"))) {
            throw denied();
        }
        email = email.strip().toLowerCase(Locale.ROOT);
        var linked = users.findByGoogleSubject(subject);

        if (linkUserId != null) {
            User patient = users.findLockedById(linkUserId).orElseThrow(this::denied);
            if (!patient.isActive() || patient.getRole() != Role.PATIENT || !patient.getEmail().equalsIgnoreCase(email)
                    || linked.filter(user -> !user.getId().equals(linkUserId)).isPresent()
                    || (patient.getGoogleSubject() != null && !subject.equals(patient.getGoogleSubject()))) {
                throw denied();
            }
            patient.setGoogleSubject(subject);
            return users.save(patient);
        }

        if (linked.isPresent()) {
            User user = linked.get();
            if (!user.isActive() || (privileged(user.getRole()) && production
                    && (workspaceDomain.isEmpty() || !workspaceDomain.equalsIgnoreCase(hostedDomain)
                        || !user.getEmail().equalsIgnoreCase(email)))) {
                throw denied();
            }
            return user;
        }

        if ((!email.endsWith("@gmail.com") && (hostedDomain == null || hostedDomain.isBlank()))
                || users.existsByEmailIgnoreCase(email)) {
            throw denied();
        }
        User account = new User();
        account.setEmail(email);
        String name = google.getFullName();
        name = name == null || name.isBlank() ? email : name.strip();
        account.setFullName(name.substring(0, Math.min(120, name.length())));
        account.setPasswordHash(passwords.encode(UUID.randomUUID().toString()));
        account.setRole(Role.PATIENT);
        account.setGoogleSubject(subject);
        User saved = users.save(account);
        PatientProfile profile = new PatientProfile();
        profile.setUser(saved);
        profiles.save(profile);
        return saved;
    }

    public void verifyLinkRequest(UserPrincipal principal, String password) {
        if (principal.getRole() != Role.PATIENT || !passwords.matches(password, principal.getPassword())) {
            throw denied();
        }
    }

    public static boolean privileged(Role role) {
        return role == Role.PLATFORM_ADMIN || role == Role.HOSPITAL_COMMITTEE;
    }

    private ForbiddenOperationException denied() {
        return new ForbiddenOperationException("This Google account cannot sign in to CareNest");
    }
}
