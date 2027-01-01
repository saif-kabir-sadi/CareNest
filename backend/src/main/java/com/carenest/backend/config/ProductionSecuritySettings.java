package com.carenest.backend.config;

import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;

import java.net.URI;
import java.nio.charset.StandardCharsets;

@Configuration
@Profile("production")
class ProductionSecuritySettings {

    private final Environment environment;

    ProductionSecuritySettings(Environment environment) {
        this.environment = environment;
    }

    @PostConstruct
    void checkProductionSettings() {
        String jwtSecret = required("JWT_SECRET");
        if (jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32
                || jwtSecret.startsWith("CareNestSuperSecureJwtKey")
                || !jwtSecret.equals(environment.getProperty("carenest.jwt.secret"))) {
            throw new IllegalStateException("Production requires a non-default JWT_SECRET of at least 32 bytes");
        }

        String databaseUrl = required("DB_URL");
        String databaseUser = required("DB_USERNAME");
        String databasePassword = required("DB_PASSWORD");
        if (!databaseUrl.startsWith("jdbc:postgresql:") || "carenest123".equals(databasePassword)
                || !databaseUrl.equals(environment.getProperty("spring.datasource.url"))
                || !databaseUser.equals(environment.getProperty("spring.datasource.username"))
                || !databasePassword.equals(environment.getProperty("spring.datasource.password"))) {
            throw new IllegalStateException("Production requires explicit PostgreSQL credentials without demo defaults");
        }

        if (!"validate".equals(environment.getProperty("spring.jpa.hibernate.ddl-auto"))
                || environment.getProperty("carenest.seed.enabled", Boolean.class, true)
                || environment.getProperty("SEED_ENABLED", Boolean.class, false)
                || environment.getProperty("spring.h2.console.enabled", Boolean.class, false)
                || environment.getProperty("springdoc.api-docs.enabled", Boolean.class, true)
                || environment.getProperty("springdoc.swagger-ui.enabled", Boolean.class, true)
                || environment.matchesProfiles("dev-h2", "test")) {
            throw new IllegalStateException("Production requires schema validation and forbids demo, test and API explorer settings");
        }

        String origins = required("CORS_ALLOWED_ORIGINS");
        if (!origins.equals(environment.getProperty("carenest.cors.allowed-origins"))) {
            throw new IllegalStateException("Production origins must match CORS_ALLOWED_ORIGINS");
        }
        for (String origin : origins.split(",", -1)) {
            validateOrigin(origin.strip());
        }
    }

    private String required(String key) {
        String value = environment.getProperty(key);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Production requires " + key);
        }
        return value;
    }

    private void validateOrigin(String value) {
        URI origin;
        try {
            origin = URI.create(value);
        } catch (IllegalArgumentException ex) {
            throw new IllegalStateException("CORS_ALLOWED_ORIGINS must contain exact HTTPS origins");
        }
        if (!"https".equals(origin.getScheme()) || origin.getHost() == null
                || origin.getUserInfo() != null || !origin.getRawPath().isEmpty()
                || origin.getQuery() != null || origin.getFragment() != null) {
            throw new IllegalStateException("CORS_ALLOWED_ORIGINS must contain exact HTTPS origins");
        }
    }
}
