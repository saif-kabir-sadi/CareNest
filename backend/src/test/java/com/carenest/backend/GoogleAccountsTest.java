package com.carenest.backend;

import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.security.GoogleAccounts;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class GoogleAccountsTest {
    private final UserRepository users = mock(UserRepository.class);
    private final PatientProfileRepository profiles = mock(PatientProfileRepository.class);
    private final MockEnvironment environment = new MockEnvironment();
    private final GoogleAccounts accounts =
            new GoogleAccounts(users, profiles, new BCryptPasswordEncoder(), "clinic.example", environment);

    @Test
    void createsOnlyPatientAccountsAndDoesNotLinkAnExistingEmailAutomatically() {
        when(users.save(any())).thenAnswer(call -> call.getArgument(0));
        var google = identity("person@gmail.com", null, true);
        User created = accounts.complete(google, null);
        assertThat(created.getRole()).isEqualTo(Role.PATIENT);
        assertThat(created.getGoogleSubject()).isEqualTo("stable-google-subject");

        when(users.existsByEmailIgnoreCase("person@gmail.com")).thenReturn(true);
        assertThatThrownBy(() -> accounts.complete(google, null)).isInstanceOf(ForbiddenOperationException.class);
    }

    @Test
    void refusesUnverifiedClaimsAndRequiresManagedDomainForProductionPrivilegedAccounts() {
        environment.setActiveProfiles("production");
        var prodAccounts = new GoogleAccounts(users, profiles, new BCryptPasswordEncoder(), "clinic.example", environment);
        User staff = new User();
        staff.setRole(Role.PLATFORM_ADMIN);
        staff.setEmail("admin@clinic.example");
        when(users.findByGoogleSubject("stable-google-subject")).thenReturn(Optional.of(staff));

        assertThatThrownBy(() -> prodAccounts.complete(identity(staff.getEmail(), "clinic.example", false), null))
                .isInstanceOf(ForbiddenOperationException.class);
        assertThatThrownBy(() -> prodAccounts.complete(identity(staff.getEmail(), "another.example", true), null))
                .isInstanceOf(ForbiddenOperationException.class);
        assertThat(prodAccounts.complete(identity(staff.getEmail(), "clinic.example", true), null)).isSameAs(staff);
        verify(users, never()).save(any());
    }

    private DefaultOidcUser identity(String email, String domain, boolean verified) {
        var token = OidcIdToken.withTokenValue("test-token")
                .subject("stable-google-subject").claim("email", email).claim("email_verified", verified);
        if (domain != null) {
            token.claim("hd", domain);
        }
        return new DefaultOidcUser(List.of(), token.build());
    }
}
