package com.carenest.backend.security;

import com.carenest.backend.exception.ForbiddenOperationException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataAccessException;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.Serializable;
import java.time.Instant;

@Component
public class GoogleLoginFlow {
    private static final Logger LOGGER = LoggerFactory.getLogger(GoogleLoginFlow.class);
    private static final String LINK_INTENT = GoogleLoginFlow.class.getName();
    private static final String START = "/api/oauth2/authorization";
    private static final String CALLBACK = "/api/login/oauth2/code/*";
    private final ClientRegistrationRepository registrations;
    private final GoogleAccounts accounts;

    public GoogleLoginFlow(ObjectProvider<ClientRegistrationRepository> registrations, GoogleAccounts accounts) {
        this.registrations = registrations.getIfAvailable();
        this.accounts = accounts;
    }

    public boolean enabled() {
        return registrations != null && registrations.findByRegistrationId("google") != null;
    }

    public void configure(HttpSecurity http) throws Exception {
        if (!enabled()) {
            return;
        }
        var resolver = new DefaultOAuth2AuthorizationRequestResolver(registrations, START);
        resolver.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());
        http.oauth2Login(oauth -> oauth
                .clientRegistrationRepository(registrations)
                .authorizedClientRepository(new DiscardedProviderTokens())
                .authorizationEndpoint(endpoint -> endpoint.authorizationRequestResolver(resolver))
                .redirectionEndpoint(endpoint -> endpoint.baseUri(CALLBACK))
                .successHandler(this::complete)
                .failureHandler((request, response, failure) -> fail(request, response)));
    }

    public void preparePatientLink(HttpServletRequest request, String password) {
        if (!enabled()) {
            throw new ForbiddenOperationException("Google sign-in is unavailable");
        }
        var user = SecurityUtils.getCurrentUser();
        accounts.verifyLinkRequest(user, password);
        request.getSession().setAttribute(LINK_INTENT, new LinkIntent(user.getId(), Instant.now().plusSeconds(300)));
    }

    private void complete(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException {
        var session = request.getSession(false);
        var pending = session == null ? null : session.getAttribute(LINK_INTENT);
        try {
            if (!(authentication.getPrincipal() instanceof OidcUser oidc)) {
                throw new ForbiddenOperationException("Google sign-in is unavailable");
            }
            Long linkUserId = null;
            if (pending instanceof LinkIntent intent) {
                if (!Instant.now().isBefore(intent.expiresAt())) {
                    throw new ForbiddenOperationException("Google account linking expired");
                }
                linkUserId = intent.userId();
            }
            var user = accounts.complete(oidc, linkUserId);
            BrowserSessionAuthentication.start(request, user.getId(), user.getEmail(), user.getRole(),
                    user.getHospital() == null ? null : user.getHospital().getId(), CredentialStamp.sha256(user.getPasswordHash()));
            LOGGER.info("security_event=google_login actorId={}", user.getId());
            response.sendRedirect(linkUserId == null ? "/login?google=complete" : "/patient/profile?google=linked");
        } catch (ForbiddenOperationException | DataAccessException ex) {
            fail(request, response);
        }
    }

    private void fail(HttpServletRequest request, HttpServletResponse response) throws IOException {
        BrowserSessionAuthentication.end(request);
        LOGGER.warn("security_event=google_login_denied");
        response.sendRedirect("/login?google=failed");
    }

    private record LinkIntent(long userId, Instant expiresAt) implements Serializable {}

    private static final class DiscardedProviderTokens implements OAuth2AuthorizedClientRepository {
        @Override
        public <T extends OAuth2AuthorizedClient> T loadAuthorizedClient(
                String registrationId, Authentication authentication, HttpServletRequest request) {
            return null;
        }

        @Override
        public void saveAuthorizedClient(OAuth2AuthorizedClient client, Authentication authentication,
                                         HttpServletRequest request, HttpServletResponse response) {
            // CareNest uses the verified identity and does not call Google APIs.
        }

        @Override
        public void removeAuthorizedClient(String registrationId, Authentication authentication,
                                           HttpServletRequest request, HttpServletResponse response) {}
    }
}
