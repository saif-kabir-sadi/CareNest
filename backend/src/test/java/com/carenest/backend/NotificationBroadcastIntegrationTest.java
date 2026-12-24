package com.carenest.backend;

import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.NotificationRepository;
import com.carenest.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NotificationBroadcastIntegrationTest {
    private static final String BROADCAST = "/api/v1/notifications/broadcast";
    private static final String PASSWORD = "sample-test-password";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper json;
    @Autowired private UserRepository users;
    @Autowired private HospitalRepository hospitals;
    @Autowired private DoctorProfileRepository doctors;
    @Autowired private AppointmentRepository appointments;
    @Autowired private NotificationRepository notifications;
    @Autowired private PasswordEncoder encoder;

    @Test
    void sendsToAuthorizedAudiencesWithoutCrossHospitalDelivery() throws Exception {
        Hospital first = hospital("NOTICE-A");
        Hospital second = hospital("NOTICE-B");
        User committee = user("committee-one", Role.HOSPITAL_COMMITTEE, first, true);
        User otherCommittee = user("committee-two", Role.HOSPITAL_COMMITTEE, second, true);
        User admin = user("admin", Role.PLATFORM_ADMIN, null, true);
        User firstDoctor = user("doctor-one", Role.DOCTOR, first, true);
        User otherDoctor = user("doctor-two", Role.DOCTOR, second, true);
        User lab = user("lab-one", Role.LAB_ASSISTANT, first, true);
        User otherLab = user("lab-two", Role.LAB_ASSISTANT, second, true);
        User patient = user("patient-one", Role.PATIENT, null, true);
        User cancelled = user("patient-cancelled", Role.PATIENT, null, true);
        User outside = user("patient-outside", Role.PATIENT, null, true);
        User inactive = user("patient-inactive", Role.PATIENT, null, false);
        DoctorProfile firstProfile = doctor(firstDoctor, first);
        DoctorProfile otherProfile = doctor(otherDoctor, second);
        visit(firstProfile, patient, AppointmentStatus.CONFIRMED, 1);
        visit(firstProfile, patient, AppointmentStatus.COMPLETED, 2);
        visit(firstProfile, cancelled, AppointmentStatus.CANCELLED, 3);
        visit(firstProfile, inactive, AppointmentStatus.PENDING, 4);
        visit(otherProfile, outside, AppointmentStatus.CONFIRMED, 1);

        String committeeToken = login(committee);
        String adminToken = login(admin);
        String patientToken = login(patient);
        preview(committeeToken, "PATIENTS").andExpect(status().isOk()).andExpect(jsonPath("$.count").value(1));
        preview(committeeToken, "COMMITTEES").andExpect(status().isForbidden());
        preview(adminToken, "LAB_ASSISTANTS").andExpect(status().isForbidden());
        send(patientToken, "PATIENTS", 1).andExpect(status().isForbidden());
        send(committeeToken, "COMMITTEES", 1).andExpect(status().isForbidden());
        send(adminToken, "DOCTORS", 1).andExpect(status().isForbidden());
        send(committeeToken, "PATIENTS", 2).andExpect(status().isBadRequest());
        assertEquals(0, unread(patient));

        send(committeeToken, "PATIENTS", 1).andExpect(status().isOk()).andExpect(jsonPath("$.count").value(1));
        send(committeeToken, "DOCTORS", 1).andExpect(status().isOk()).andExpect(jsonPath("$.count").value(1));
        send(committeeToken, "LAB_ASSISTANTS", 1).andExpect(status().isOk()).andExpect(jsonPath("$.count").value(1));
        assertEquals(1, unread(patient));
        assertEquals(1, unread(firstDoctor));
        assertEquals(1, unread(lab));
        assertEquals(0, unread(cancelled));
        assertEquals(0, unread(outside));
        assertEquals(0, unread(otherDoctor));
        assertEquals(0, unread(otherLab));
        assertEquals(0, unread(inactive));

        send(adminToken, "COMMITTEES", recipientCount(adminToken, "COMMITTEES")).andExpect(status().isOk());
        send(adminToken, "PATIENTS", recipientCount(adminToken, "PATIENTS")).andExpect(status().isOk());
        assertEquals(1, unread(committee));
        assertEquals(1, unread(otherCommittee));
        assertEquals(2, unread(patient));
        assertEquals(1, unread(outside));
        assertEquals(1, unread(cancelled));
        assertEquals(0, unread(inactive));
        mvc.perform(get("/api/v1/notifications").header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].title").value("Service notice"))
                .andExpect(jsonPath("$.content[0].type").value("ANNOUNCEMENT"));
    }

    private long unread(User user) { return notifications.countByUserIdAndReadFalse(user.getId()); }

    private long recipientCount(String token, String audience) throws Exception {
        return json.readTree(preview(token, audience).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString()).get("count").asLong();
    }

    private ResultActions preview(String token, String audience) throws Exception {
        return mvc.perform(get(BROADCAST + "/recipients").header("Authorization", "Bearer " + token).param("audience", audience));
    }

    private ResultActions send(String token, String audience, long count) throws Exception {
        return mvc.perform(post(BROADCAST).header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                        "audience", audience, "title", "Service notice", "message", "Sample message", "expectedCount", count))));
    }

    private String login(User user) throws Exception {
        var response = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", user.getEmail(), "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn().getResponse();
        return json.readTree(response.getContentAsString()).get("token").asText();
    }

    private Hospital hospital(String code) {
        Hospital hospital = new Hospital();
        hospital.setName(code);
        hospital.setCode(code);
        hospital.setAddress("Test address");
        hospital.setCity("Test city");
        hospital.setPhone("0000000");
        return hospitals.save(hospital);
    }

    private User user(String name, Role role, Hospital hospital, boolean active) {
        User user = new User();
        user.setFullName(name);
        user.setEmail(name + "@notice.test");
        user.setPasswordHash(encoder.encode(PASSWORD));
        user.setRole(role);
        user.setHospital(hospital);
        user.setActive(active);
        return users.save(user);
    }

    private DoctorProfile doctor(User user, Hospital hospital) {
        DoctorProfile doctor = new DoctorProfile();
        doctor.setUser(user);
        doctor.setHospital(hospital);
        doctor.setSpecialization("Medicine");
        return doctors.save(doctor);
    }

    private void visit(DoctorProfile doctor, User patient, AppointmentStatus status, int token) {
        Appointment visit = new Appointment();
        visit.setDoctor(doctor);
        visit.setHospital(doctor.getHospital());
        visit.setPatient(patient);
        visit.setAppointmentDate(LocalDate.now().minusDays(1));
        visit.setStartTime(LocalTime.of(9, 0).plusMinutes(token * 20L));
        visit.setEndTime(visit.getStartTime().plusMinutes(20));
        visit.setTokenNumber(token);
        visit.setStatus(status);
        appointments.save(visit);
    }
}
