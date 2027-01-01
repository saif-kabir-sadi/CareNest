package com.carenest.backend.config;

import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;

import java.net.URI;
import java.nio.file.Path;

@Configuration
@Profile("production")
class ProductionSecuritySettings {

    private final Environment environment;

    ProductionSecuritySettings(Environment environment) {
        this.environment = environment;
    }

    @PostConstruct
    void checkProductionSettings() {
        String databaseUrl = required("DB_URL");
        String databaseUser = required("DB_USERNAME");
        String databasePassword = required("DB_PASSWORD");
        if (!databaseUrl.startsWith("jdbc:postgresql:") || "carenest123".equals(databasePassword)
                || "postgres".equalsIgnoreCase(databaseUser)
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

        String storage = required("LAB_REPORTS_DIR");
        if (!Path.of(storage).isAbsolute() || !storage.equals(environment.getProperty("carenest.storage.lab-reports-dir"))) {
            throw new IllegalStateException("Production requires an absolute LAB_REPORTS_DIR on private storage");
        }

        String origins = required("CORS_ALLOWED_ORIGINS");
        if (!origins.equals(environment.getProperty("carenest.cors.allowed-origins"))) {
            throw new IllegalStateException("Production origins must match CORS_ALLOWED_ORIGINS");
        }
        String callback = required("GOOGLE_OAUTH_REDIRECT_URI");
        String domain = required("GOOGLE_WORKSPACE_DOMAIN");
        boolean callbackMatchesOrigin = false;
        for (String origin : origins.split(",", -1)) {
            String allowedOrigin = origin.strip();
            validateOrigin(allowedOrigin);
            callbackMatchesOrigin |= callback.equals(allowedOrigin + "/api/login/oauth2/code/google");
        }
        if (!environment.matchesProfiles("google") || !callbackMatchesOrigin
                || !domain.matches("[a-zA-Z0-9][a-zA-Z0-9.-]*[.][a-zA-Z]{2,63}")) {
            throw new IllegalStateException("Production requires Google Workspace and a registered HTTPS callback");
        }
        required("GOOGLE_OAUTH_CLIENT_ID");
        required("GOOGLE_OAUTH_CLIENT_SECRET");
        String recoveryOrigin = required("RECOVERY_PUBLIC_ORIGIN");
        validateOrigin(recoveryOrigin);
        if (!callback.equals(recoveryOrigin + "/api/login/oauth2/code/google")) {
            throw new IllegalStateException("Password reset links must use the production application origin");
        }
        required("RECOVERY_FROM_EMAIL");
        required("SMTP_HOST");
        required("SMTP_USERNAME");
        required("SMTP_PASSWORD");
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
