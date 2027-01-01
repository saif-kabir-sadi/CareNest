package com.carenest.backend.config;

import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.security.BrowserSessionAuthentication;
import com.carenest.backend.security.CustomUserDetailsService;
import com.carenest.backend.security.GoogleLoginFlow;
import jakarta.servlet.DispatcherType;
import org.springframework.security.web.context.NullSecurityContextRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final boolean production;

    @Value("${carenest.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000}")
    private String allowedOrigins;

    public SecurityConfig(Environment environment) {
        this.production = environment.matchesProfiles("production");
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, CustomUserDetailsService users, GoogleLoginFlow google) throws Exception {
        http
                .securityContext(context -> context.securityContextRepository(new NullSecurityContextRepository()))
                .cors(Customizer.withDefaults())
                .requestCache(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, error) -> response.setStatus(401))
                        .accessDeniedHandler((request, response, error) -> response.setStatus(403)))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.NEVER))
                .addFilterAfter(new BrowserSessionAuthentication(users), CsrfFilter.class)
                .authorizeHttpRequests(auth -> {
                    auth.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll();
                    auth.requestMatchers(
                            "/api/v1/health",
                            "/api/v1/auth/register",
                            "/api/v1/auth/login",
                            "/api/v1/auth/csrf",
                            "/api/v1/auth/options",
                            "/api/v1/auth/recovery",
                            "/api/v1/auth/recovery/reset",
                            "/api/oauth2/authorization/google",
                            "/api/login/oauth2/code/google",
                            "/api/v1/public/**"
                    ).permitAll();
                    if (production) {
                        auth.requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").denyAll();
                    } else {
                        auth.requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll();
                    }
                    auth.anyRequest().authenticated();
                });
        if (production) {
            http.headers(headers -> headers
                    .contentSecurityPolicy(policy ->
                            policy.policyDirectives("default-src 'none'; frame-ancestors 'none'; base-uri 'none'"))
                    .referrerPolicy(Customizer.withDefaults()));
        }
        google.configure(http);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder(production ? 12 : 10);
        return new PasswordEncoder() {
            @Override
            public String encode(CharSequence password) {
                if (production && (password.length() < 12
                        || password.toString().getBytes(StandardCharsets.UTF_8).length > 72)) {
                    throw new BadRequestException("Use a password of at least 12 characters and at most 72 UTF-8 bytes");
                }
                return bcrypt.encode(password);
            }

            @Override
            public boolean matches(CharSequence password, String encodedPassword) {
                return bcrypt.matches(password, encodedPassword);
            }

            @Override
            public boolean upgradeEncoding(String encodedPassword) {
                return bcrypt.upgradeEncoding(encodedPassword);
            }
        };
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(allowedOrigins.split(",")).map(String::trim).toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Content-Type", "X-CSRF-TOKEN"));
        config.setExposedHeaders(List.of("Content-Disposition"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
