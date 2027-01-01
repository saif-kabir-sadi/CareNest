package com.carenest.backend;

import com.carenest.backend.repository.UserRepository;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import com.carenest.backend.security.BrowserSessionAuthentication;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "RECOVERY_FROM_EMAIL=noreply@carenest.test",
        "RECOVERY_PUBLIC_ORIGIN=https://carenest.test",
        "spring.security.oauth2.client.registration.google.client-id=local-test-client",
        "spring.security.oauth2.client.registration.google.client-secret=local-test-secret",
        "spring.security.oauth2.client.registration.google.redirect-uri=http://localhost:5173/api/login/oauth2/code/google",
        "spring.security.oauth2.client.registration.google.scope=openid,email,profile"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BrowserSessionIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    @MockitoBean JavaMailSender mail;

    @Test
    void browserSessionsRequireCsrfRotateAtLoginAndStayRevokedAfterReactivation() throws Exception {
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
        user.setActive(true);
        users.save(user);
        mvc.perform(get("/api/v1/auth/me").session(active)).andExpect(status().isUnauthorized());
        assertThat(active.isInvalid()).isTrue();
    }

    @Test
    void startsGoogleLoginWithStateNonceAndPkce() throws Exception {
        mvc.perform(get("/api/v1/auth/options"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.googleEnabled").value(true));
        mvc.perform(get("/api/oauth2/authorization/google"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string("Location", allOf(
                        containsString("https://accounts.google.com/o/oauth2/v2/auth?"),
                        containsString("state="), containsString("nonce="),
                        containsString("code_challenge_method=S256"),
                        containsString("client_id=local-test-client"))));
    }

    @Test
    void recoveryUsesOneTimeEmailLinkAndRevokesThePreviousSession() throws Exception {
        MockHttpSession registration = new MockHttpSession();
        var account = mvc.perform(post("/api/v1/auth/register").session(registration)
                        .header("X-CSRF-TOKEN", csrf(registration)).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Recovery Test","email":"recovery@carenest.test","password":"initial-password"}
                                """))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.credentialStamp").doesNotExist()).andReturn();
        var oldSession = (MockHttpSession) account.getRequest().getSession(false);
        MockHttpSession recovery = new MockHttpSession();
        mvc.perform(post("/api/v1/auth/recovery").session(recovery).header("X-CSRF-TOKEN", csrf(recovery))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"email":"recovery@carenest.test"}
                                """))
                .andExpect(status().isAccepted());

        var message = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mail, timeout(6000)).send(message.capture());
        var link = java.util.regex.Pattern.compile("/reset-password#token=([A-Za-z0-9_-]{43})")
                .matcher(message.getValue().getText());
        assertThat(link.find()).isTrue();
        String body = mapper.writeValueAsString(java.util.Map.of("token", link.group(1), "password", "new-patient-password"));

        mvc.perform(post("/api/v1/auth/recovery/reset").session(recovery).header("X-CSRF-TOKEN", csrf(recovery))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/auth/recovery/reset").session(recovery).header("X-CSRF-TOKEN", csrf(recovery))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/v1/auth/me").session(oldSession)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/auth/login").session(recovery).header("X-CSRF-TOKEN", csrf(recovery))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"email":"recovery@carenest.test","password":"new-patient-password"}
                                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.credentialStamp").doesNotExist());
    }

    @Test
    void notificationPollingDoesNotExtendIdleSessionLifetime() throws Exception {
        MockHttpSession anonymous = new MockHttpSession();
        var registration = mvc.perform(post("/api/v1/auth/register").session(anonymous)
                        .header("X-CSRF-TOKEN", csrf(anonymous)).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Idle Test","email":"idle-poll@carenest.test","password":"test-password"}
                                """))
                .andExpect(status().isCreated()).andReturn();
        var session = (MockHttpSession) registration.getRequest().getSession(false);
        Object identity = session.getAttribute(BrowserSessionAuthentication.class.getName());
        var idleDeadline = (AtomicLong) ReflectionTestUtils.getField(identity, "idleUntil");
        long originalDeadline = idleDeadline.get();

        mvc.perform(get("/api/v1/notifications/unread-count").session(session))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control", containsString("no-store")));
        assertThat(idleDeadline.get()).isEqualTo(originalDeadline);
        idleDeadline.set(Instant.now().minusSeconds(1).toEpochMilli());
        mvc.perform(get("/api/v1/notifications/unread-count").session(session)).andExpect(status().isUnauthorized());
        assertThat(session.isInvalid()).isTrue();
    }

    private String csrf(MockHttpSession session) throws Exception {
        var response = mvc.perform(get("/api/v1/auth/csrf").session(session))
                .andExpect(status().isOk()).andReturn().getResponse();
        return mapper.readTree(response.getContentAsString()).get("token").asText();
    }
}
