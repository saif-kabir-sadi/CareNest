package com.carenest.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatCode;

class ProductionSecuritySettingsTest {
    @Test
    void rejectsMissingProductionSecrets() {
        assertThatThrownBy(() -> new ProductionSecuritySettings(new MockEnvironment()).checkProductionSettings())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DB_URL");
    }

    @Test
    void rejectsDemoSeedingAndNonHttpsOrigins() {
        var environment = safeEnvironment().withProperty("SEED_ENABLED", "true");
        assertThatThrownBy(() -> new ProductionSecuritySettings(environment).checkProductionSettings())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("forbids demo");

        environment.setProperty("SEED_ENABLED", "false");
        environment.setProperty("CORS_ALLOWED_ORIGINS", "http://carenest.example");
        assertThatThrownBy(() -> new ProductionSecuritySettings(environment).checkProductionSettings())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("exact HTTPS origins");
    }

    @Test
    void acceptsExplicitSettings() {
        assertThatCode(() -> new ProductionSecuritySettings(safeEnvironment()).checkProductionSettings())
                .doesNotThrowAnyException();
    }

    private MockEnvironment safeEnvironment() {
        var environment = new MockEnvironment();
        environment.setActiveProfiles("production", "google");
        return environment
                .withProperty("GOOGLE_OAUTH_CLIENT_ID", "test-client-id")
                .withProperty("GOOGLE_OAUTH_CLIENT_SECRET", "test-client-secret-for-unit-test")
                .withProperty("GOOGLE_WORKSPACE_DOMAIN", "carenest.example")
                .withProperty("GOOGLE_OAUTH_REDIRECT_URI", "https://carenest.example/api/login/oauth2/code/google")
                .withProperty("DB_URL", "jdbc:postgresql://internal.example/carenest")
                .withProperty("DB_USERNAME", "carenest_app")
                .withProperty("DB_PASSWORD", "unit-test-database-password")
                .withProperty("spring.datasource.url", "${DB_URL}")
                .withProperty("spring.datasource.username", "${DB_USERNAME}")
                .withProperty("spring.datasource.password", "${DB_PASSWORD}")
                .withProperty("spring.jpa.hibernate.ddl-auto", "validate")
                .withProperty("carenest.seed.enabled", "false")
                .withProperty("springdoc.api-docs.enabled", "false")
                .withProperty("springdoc.swagger-ui.enabled", "false")
                .withProperty("CORS_ALLOWED_ORIGINS", "https://carenest.example")
                .withProperty("carenest.cors.allowed-origins", "${CORS_ALLOWED_ORIGINS}");
    }
}
