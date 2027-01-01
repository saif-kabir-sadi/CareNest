package com.carenest.backend;

import com.carenest.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "carenest.auth.test-bearer=false")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BrowserSessionIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;

    @Test
    void browserSessionsRequireCsrfRotateAtLoginAndRevokeOnLogoutOrDeactivation() throws Exception {
        String account = """
                {"fullName":"Session Test","email":"browser-session@carenest.test","password":"test-password"}
                """;
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON).content(account))
                .andExpect(status().isForbidden());

        MockHttpSession anonymous = new MockHttpSession();
        String csrf = csrf(anonymous);
        var registration = mvc.perform(post("/api/v1/auth/register").session(anonymous)
                        .header("X-CSRF-TOKEN", csrf).contentType(MediaType.APPLICATION_JSON).content(account))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.token").doesNotExist()).andReturn();
        MockHttpSession authenticated = (MockHttpSession) registration.getRequest().getSession(false);
        assertThat(anonymous.isInvalid()).isTrue();
        assertThat(authenticated.getMaxInactiveInterval()).isEqualTo(1800);
        mvc.perform(get("/api/v1/auth/me").session(authenticated))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("browser-session@carenest.test"));
        mvc.perform(post("/api/v1/auth/logout").session(authenticated).header("X-CSRF-TOKEN", csrf))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/auth/logout").session(authenticated).header("X-CSRF-TOKEN", csrf(authenticated)))
                .andExpect(status().isNoContent());
        assertThat(authenticated.isInvalid()).isTrue();
        mvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());

        MockHttpSession signIn = new MockHttpSession();
        var login = mvc.perform(post("/api/v1/auth/login").session(signIn)
                        .header("X-CSRF-TOKEN", csrf(signIn)).contentType(MediaType.APPLICATION_JSON).content(account))
                .andExpect(status().isOk()).andReturn();
        MockHttpSession active = (MockHttpSession) login.getRequest().getSession(false);
        var user = users.findByEmailIgnoreCase("browser-session@carenest.test").orElseThrow();
        user.setActive(false);
        users.save(user);
        mvc.perform(get("/api/v1/auth/me").session(active)).andExpect(status().isUnauthorized());
        assertThat(active.isInvalid()).isTrue();
    }

    private String csrf(MockHttpSession session) throws Exception {
        var response = mvc.perform(get("/api/v1/auth/csrf").session(session))
                .andExpect(status().isOk()).andReturn().getResponse();
        return mapper.readTree(response.getContentAsString()).get("token").asText();
    }
}
