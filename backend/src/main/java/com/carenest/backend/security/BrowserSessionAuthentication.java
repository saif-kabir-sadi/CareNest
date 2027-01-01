package com.carenest.backend.security;

import com.carenest.backend.model.Role;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.io.Serializable;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicLong;

public class BrowserSessionAuthentication extends OncePerRequestFilter {

    private static final String SESSION_IDENTITY = BrowserSessionAuthentication.class.getName();
    private static final Duration IDLE_LIMIT = Duration.ofMinutes(30);
    private static final Duration ABSOLUTE_LIMIT = Duration.ofHours(8);
    private final CustomUserDetailsService users;

    public BrowserSessionAuthentication(CustomUserDetailsService users) {
        this.users = users;
    }

    public static void start(HttpServletRequest request, long userId, String email, Role role, Long hospitalId, String credentialStamp) {
        end(request);
        var session = request.getSession(true);
        session.setMaxInactiveInterval(Math.toIntExact(IDLE_LIMIT.toSeconds()));
        Instant now = Instant.now();
        session.setAttribute(SESSION_IDENTITY, new Identity(userId, email, role, hospitalId, credentialStamp,
                now.plus(ABSOLUTE_LIMIT), new AtomicLong(now.plus(IDLE_LIMIT).toEpochMilli())));
    }

    public static void end(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        var session = request.getSession(false);
        if (session != null && session.getAttribute(SESSION_IDENTITY) instanceof Identity identity) {
            restore(request, identity);
        }
        chain.doFilter(request, response);
    }

    private void restore(HttpServletRequest request, Identity identity) {
        Instant now = Instant.now();
        if (!now.isBefore(identity.expiresAt()) || now.toEpochMilli() >= identity.idleUntil().get()) {
            end(request);
            return;
        }
        try {
            UserPrincipal user = (UserPrincipal) users.loadUserByUsername(identity.email());
            if (!user.isEnabled() || user.getId() != identity.userId() || user.getRole() != identity.role()
                    || !Objects.equals(user.getHospitalId(), identity.hospitalId())
                    || !identity.credentialStamp().equals(user.credentialStamp())) {
                end(request);
                return;
            }
            String path = request.getRequestURI().substring(request.getContextPath().length());
            if (!"GET".equals(request.getMethod()) || (!"/api/v1/notifications".equals(path)
                    && !"/api/v1/notifications/unread-count".equals(path))) {
                identity.idleUntil().accumulateAndGet(now.plus(IDLE_LIMIT).toEpochMilli(), Math::max);
            }
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, user.getAuthorities()));
            SecurityContextHolder.setContext(context);
        } catch (UsernameNotFoundException ex) {
            end(request);
        }
    }

    private record Identity(long userId, String email, Role role, Long hospitalId, String credentialStamp,
                            Instant expiresAt, AtomicLong idleUntil) implements Serializable {}
}
