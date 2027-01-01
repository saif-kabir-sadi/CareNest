package com.carenest.backend;

import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.UserRepository;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndHospitalFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setupAdmin() {
        if (!userRepository.existsByEmailIgnoreCase("superadmin@carenest.test")) {
            User admin = new User();
            admin.setFullName("Platform Super Admin");
            admin.setEmail("superadmin@carenest.test");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(Role.PLATFORM_ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }

    @Test
    void fullHospitalOnboardingScheduleAndPatientRegistrationFlow() throws Exception {
        // 1. Login as Platform Admin
        MockHttpSession adminSession = loginAndGetSession("superadmin@carenest.test", "admin123");

        // 2. Create two Hospitals
        String hospital1Payload = """
                {
                  "name": "Dhaka Care Medical",
                  "code": "DCM01",
                  "address": "12 Green Road",
                  "city": "Dhaka",
                  "phone": "+8801700000001",
                  "email": "info@dhakacare.test",
                  "emergencyAvailable": true
                }
                """;
        MvcResult h1Result = mockMvc.perform(post("/api/v1/admin/hospitals")
                        .session(adminSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(hospital1Payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("DCM01"))
                .andReturn();
        long hospital1Id = objectMapper.readTree(h1Result.getResponse().getContentAsString()).get("id").asLong();

        // 3. Provision Hospital Committee Member for Hospital 1
        String committeePayload = """
                {
                  "fullName": "Committee Lead",
                  "email": "committee@dhakacare.test",
                  "password": "password123",
                  "phone": "+8801700000002"
                }
                """;
        mockMvc.perform(post("/api/v1/admin/hospitals/" + hospital1Id + "/committee")
                        .session(adminSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(committeePayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("HOSPITAL_COMMITTEE"))
                .andExpect(jsonPath("$.hospitalId").value(hospital1Id));

        MockHttpSession committeeSession = loginAndGetSession("committee@dhakacare.test", "password123");

        // 4. Committee Adds a Doctor and Lab Assistant
        String doctorPayload = """
                {
                  "fullName": "Dr. Ayesha Rahman",
                  "email": "ayesha@dhakacare.test",
                  "password": "password123",
                  "phone": "+8801700000003",
                  "specialization": "Cardiology",
                  "qualification": "MBBS, FCPS",
                  "licenseNumber": "BMDC-1029",
                  "experienceYears": 8,
                  "consultationFee": 1200.00,
                  "chamberRoom": "Room 302"
                }
                """;
        MvcResult docRes = mockMvc.perform(post("/api/v1/committee/doctors")
                        .session(committeeSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(doctorPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.specialization").value("Cardiology"))
                .andReturn();
        long doctorId = objectMapper.readTree(docRes.getResponse().getContentAsString()).get("id").asLong();

        String labPayload = """
                {
                  "fullName": "Lab Tech Karim",
                  "email": "lab@dhakacare.test",
                  "password": "password123",
                  "phone": "+8801700000004"
                }
                """;
        mockMvc.perform(post("/api/v1/committee/lab-assistants")
                        .session(committeeSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(labPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("LAB_ASSISTANT"));

        // 5. Committee Adds Doctor Schedule for next Monday
        String schedulePayload = """
                {
                  "dayOfWeek": "MONDAY",
                  "startTime": "09:00:00",
                  "endTime": "11:00:00",
                  "slotDurationMinutes": 30,
                  "maxPatientsPerSlot": 2
                }
                """;
        mockMvc.perform(post("/api/v1/committee/doctors/" + doctorId + "/schedules")
                        .session(committeeSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(schedulePayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.dayOfWeek").value("MONDAY"));

        // 6. Verify Overview KPIs
        mockMvc.perform(get("/api/v1/committee/overview")
                        .session(committeeSession).with(csrf().asHeader()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeDoctors").value(1))
                .andExpect(jsonPath("$.activeLabAssistants").value(1))
                .andExpect(jsonPath("$.activeScheduleBlocks").value(1));

        // 7. Patient Registration & Public Browsing
        String patientReg = """
                {
                  "fullName": "Patient Tanvir",
                  "email": "tanvir@patient.test",
                  "password": "password123",
                  "phone": "+8801700000009"
                }
                """;
        MvcResult patientRes = mockMvc.perform(post("/api/v1/auth/register").with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(patientReg))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("PATIENT"))
                .andReturn();
        MockHttpSession patientSession = (MockHttpSession) patientRes.getRequest().getSession(false);

        // Patient is forbidden from Committee endpoints
        mockMvc.perform(get("/api/v1/committee/overview")
                        .session(patientSession).with(csrf().asHeader()))
                .andExpect(status().isForbidden());

        // Public catalog & available slots check
        LocalDate nextMonday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.MONDAY));
        mockMvc.perform(get("/api/v1/public/hospitals")
                        .param("city", "Dhaka"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].name").value("Dhaka Care Medical"));

        mockMvc.perform(get("/api/v1/public/doctors/" + doctorId + "/available-slots")
                        .param("date", nextMonday.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));

        String publicHospital = "/api/v1/public/hospitals/" + hospital1Id;
        String statusPath = "/api/v1/admin/hospitals/" + hospital1Id + "/status";
        String catalog = "/api/v1/public/hospitals";
        String booking = """
                {"doctorId":%d,"appointmentDate":"%s","startTime":"09:00:00"}
                """.formatted(doctorId, nextMonday);
        mockMvc.perform(post("/api/v1/patient/appointments").session(patientSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON).content(booking))
                .andExpect(status().isCreated());
        mockMvc.perform(get(publicHospital)).andExpect(status().isOk());
        mockMvc.perform(patch(statusPath).session(patientSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"active\":false}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(patch(statusPath).session(adminSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"active\":false}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.active").value(false));
        mockMvc.perform(get("/api/v1/admin/hospitals").session(adminSession).with(csrf().asHeader()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.code == 'DCM01')].active", org.hamcrest.Matchers.hasItem(false)));
        mockMvc.perform(get(publicHospital)).andExpect(status().isNotFound());
        mockMvc.perform(get(publicHospital + "/doctors")).andExpect(status().isNotFound());
        mockMvc.perform(get(catalog).param("city", "Dhaka"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[?(@.code == 'DCM01')]").isEmpty());
        mockMvc.perform(get("/api/v1/public/doctors/" + doctorId + "/available-slots")
                        .param("date", nextMonday.toString()))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/v1/patient/appointments").session(patientSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON).content(booking.replace("09:00:00", "09:30:00")))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/v1/patient/appointments").session(patientSession).with(csrf().asHeader()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(patch(statusPath).session(adminSession).with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"active\":true}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.active").value(true));
        mockMvc.perform(get(publicHospital)).andExpect(status().isOk());
        mockMvc.perform(get(catalog).param("city", "Dhaka"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[?(@.code == 'DCM01')]").isNotEmpty());
    }

    private MockHttpSession loginAndGetSession(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(java.util.Map.of("email", email, "password", password));
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login").with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}
