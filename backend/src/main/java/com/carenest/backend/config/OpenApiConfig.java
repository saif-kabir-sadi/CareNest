package com.carenest.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI careNestOpenApi() {
        final String csrfScheme = "csrfToken";
        return new OpenAPI()
                .info(new Info()
                        .title("CareNest Multi-Hospital REST API")
                        .version("1.0.0")
                        .description("Use the browser session cookie on protected routes. Obtain a CSRF token from "
                                + "GET /api/v1/auth/csrf before requests that change data."))
                .components(new Components()
                        .addSecuritySchemes("browserSession", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("JSESSIONID"))
                        .addSecuritySchemes(csrfScheme, new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.HEADER)
                                .name("X-CSRF-TOKEN")));
    }
}
