package com.carenest.backend;

import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ClinicalWorkflowIntegrationTest {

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
        if (!userRepository.existsByEmailIgnoreCase("clinicaladmin@carenest.test")) {
            User admin = new User();
            admin.setFullName("Clinical Admin");
            admin.setEmail("clinicaladmin@carenest.test");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setRole(Role.PLATFORM_ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }

    @Test
    void endToEndBookingPrescriptionPdfAndLabReportWorkflow() throws Exception {
        String adminToken = login("clinicaladmin@carenest.test", "admin123");

        // Create Hospital
        MvcResult hospRes = mockMvc.perform(post("/api/v1/admin/hospitals")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Metro Care Hospital",
                                  "code": "MCH99",
                                  "address": "88 Mirpur Road",
                                  "city": "Dhaka",
                                  "phone": "+8801799000001"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long hospitalId = objectMapper.readTree(hospRes.getResponse().getContentAsString()).get("id").asLong();

        // Provision Committee, Doctor, Lab Assistant
        mockMvc.perform(post("/api/v1/admin/hospitals/" + hospitalId + "/committee")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Metro Committee",
                                  "email": "comm.metro@carenest.test",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isCreated());
        String committeeToken = login("comm.metro@carenest.test", "password123");

        MvcResult docRes = mockMvc.perform(post("/api/v1/committee/doctors")
                        .header("Authorization", "Bearer " + committeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Dr. Nabil Rahman",
                                  "email": "nabil.metro@carenest.test",
                                  "password": "password123",
                                  "specialization": "Medicine",
                                  "qualification": "MBBS, FCPS",
                                  "experienceYears": 6,
                                  "consultationFee": 1000.00,
                                  "chamberRoom": "Room 101"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long doctorId = objectMapper.readTree(docRes.getResponse().getContentAsString()).get("id").asLong();
        String doctorToken = login("nabil.metro@carenest.test", "password123");

        mockMvc.perform(post("/api/v1/committee/lab-assistants")
                        .header("Authorization", "Bearer " + committeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Lab Tech Sara",
                                  "email": "sara.lab@carenest.test",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isCreated());
        String labToken = login("sara.lab@carenest.test", "password123");

        // Doctor adds Tuesday schedule (capacity = 1)
        mockMvc.perform(post("/api/v1/doctor/schedules")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "dayOfWeek": "TUESDAY",
                                  "startTime": "10:00:00",
                                  "endTime": "11:00:00",
                                  "slotDurationMinutes": 30,
                                  "maxPatientsPerSlot": 1
                                }
                                """))
                .andExpect(status().isCreated());

        // Register Patient 1 & Patient 2
        MvcResult p1Res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Patient Rashed",
                                  "email": "rashed.p1@carenest.test",
                                  "password": "password123",
                                  "phone": "+8801711111111"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode p1Node = objectMapper.readTree(p1Res.getResponse().getContentAsString());
        String patient1Token = p1Node.get("token").asText();
        long patient1Id = p1Node.get("user").get("id").asLong();

        MvcResult p2Res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Patient Nadia",
                                  "email": "nadia.p2@carenest.test",
                                  "password": "password123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode p2Node = objectMapper.readTree(p2Res.getResponse().getContentAsString());
        String patient2Token = p2Node.get("token").asText();
        long patient2Id = p2Node.get("user").get("id").asLong();

        // Patient 1 updates medical profile
        mockMvc.perform(put("/api/v1/patient/profile")
                        .header("Authorization", "Bearer " + patient1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "bloodGroup": "A+",
                                  "allergies": "Sulfa drugs",
                                  "chronicConditions": "Hypertension"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bloodGroup").value("A+"));

        // Book Appointment on next Tuesday at 10:00
        LocalDate nextTuesday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.TUESDAY));
        String bookPayload = objectMapper.writeValueAsString(Map.of(
                "doctorId", doctorId,
                "appointmentDate", nextTuesday.toString(),
                "startTime", "10:00:00",
                "symptoms", "Persistent headache and high BP"
        ));
        MvcResult apptRes = mockMvc.perform(post("/api/v1/patient/appointments")
                        .header("Authorization", "Bearer " + patient1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenNumber").value(1))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        long appointmentId = objectMapper.readTree(apptRes.getResponse().getContentAsString()).get("id").asLong();

        // Patient 2 trying to book the full 10:00 slot must fail (anti-double-booking)
        mockMvc.perform(post("/api/v1/patient/appointments")
                        .header("Authorization", "Bearer " + patient2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookPayload))
                .andExpect(status().isBadRequest());

        // Committee confirms appointment
        mockMvc.perform(patch("/api/v1/committee/appointments/" + appointmentId + "/status")
                        .header("Authorization", "Bearer " + committeeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "CONFIRMED", "committeeNotes": "Verified insurance"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mockMvc.perform(get("/api/v1/lab/patients")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(patient1Id));
        mockMvc.perform(get("/api/v1/committee/patients")
                        .param("search", "nadia")
                        .header("Authorization", "Bearer " + committeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        // Lab Assistant uploads a PDF lab report for Patient 1
        var pdfOutput = new java.io.ByteArrayOutputStream();
        var document = new com.lowagie.text.Document();
        com.lowagie.text.pdf.PdfWriter.getInstance(document, pdfOutput);
        document.open();
        document.add(new com.lowagie.text.Paragraph("CareNest Lab Report Test"));
        document.close();
        MockMultipartFile reportFile = new MockMultipartFile(
                "file",
                "cbc_lipid_profile.pdf",
                "application/pdf",
                pdfOutput.toByteArray()
        );
        mockMvc.perform(multipart("/api/v1/lab/reports")
                        .file(reportFile)
                        .param("patientId", String.valueOf(patient2Id))
                        .param("testName", "Out-of-scope report")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/api/v1/patient/lab-access/" + hospitalId)
                        .header("Authorization", "Bearer " + patient2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.expiresAt").exists());
        mockMvc.perform(get("/api/v1/lab/patients").param("search", "nadia")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(patient2Id));
        mockMvc.perform(get("/api/v1/committee/patients").param("search", "nadia")
                        .header("Authorization", "Bearer " + committeeToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        mockMvc.perform(delete("/api/v1/patient/lab-access/" + hospitalId)
                        .header("Authorization", "Bearer " + patient2Token))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/lab/patients").param("search", "nadia")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        MockMultipartFile invalidPdf = new MockMultipartFile(
                "file", "invalid.pdf", "application/pdf", "Not a PDF file".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/v1/lab/reports")
                        .file(invalidPdf)
                        .param("patientId", String.valueOf(patient1Id))
                        .param("testName", "Invalid upload")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isBadRequest());
        MvcResult labRes = mockMvc.perform(multipart("/api/v1/lab/reports")
                        .file(reportFile)
                        .param("patientId", String.valueOf(patient1Id))
                        .param("appointmentId", String.valueOf(appointmentId))
                        .param("testName", "Complete Blood Count & Lipid Panel")
                        .param("testCategory", "Hematology")
                        .param("resultSummary", "LDL slightly elevated (145 mg/dL)")
                        .param("referenceRange", "LDL < 100 mg/dL")
                        .param("statusFlag", "ABNORMAL")
                        .header("Authorization", "Bearer " + labToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.testName").value("Complete Blood Count & Lipid Panel"))
                .andReturn();
        long reportId = objectMapper.readTree(labRes.getResponse().getContentAsString()).get("id").asLong();

        // Doctor opens appointment clinical summary (sees blood group, allergies, and uploaded lab report)
        mockMvc.perform(get("/api/v1/doctor/appointments/" + appointmentId + "/patient-summary")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.patientProfile.bloodGroup").value("A+"))
                .andExpect(jsonPath("$.patientProfile.allergies").value("Sulfa drugs"))
                .andExpect(jsonPath("$.labReports[0].testName").value("Complete Blood Count & Lipid Panel"));

        // Doctor creates digital prescription with Care Guidelines
        String rxPayload = """
                {
                  "diagnosis": "Stage 1 Hypertension with Mild Dyslipidemia",
                  "clinicalNotes": "Monitor BP twice daily for 2 weeks.",
                  "medications": [
                    {
                      "name": "Amlodipine",
                      "dosage": "5 mg",
                      "frequency": "0+0+1",
                      "duration": "30 days",
                      "instruction": "After dinner"
                    },
                    {
                      "name": "Atorvastatin",
                      "dosage": "10 mg",
                      "frequency": "0+0+1",
                      "duration": "30 days",
                      "instruction": "At bedtime"
                    }
                  ],
                  "lifestyleGuidelines": "Walk briskly 30 minutes daily and sleep 7-8 hours.",
                  "dietaryAdvice": "Low sodium diet; avoid fried foods and red meat.",
                  "precautions": "Seek urgent care if systolic BP exceeds 160 or severe dizziness occurs.",
                  "recommendedTests": "Repeat Lipid Profile after 6 weeks",
                  "followUpDate": "%s"
                }
                """.formatted(LocalDate.now().plusDays(14));

        MvcResult rxRes = mockMvc.perform(post("/api/v1/doctor/appointments/" + appointmentId + "/prescription")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(rxPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.medications.length()").value(2))
                .andExpect(jsonPath("$.lifestyleGuidelines").value("Walk briskly 30 minutes daily and sleep 7-8 hours."))
                .andReturn();
        long prescriptionId = objectMapper.readTree(rxRes.getResponse().getContentAsString()).get("id").asLong();

        // Patient 1 downloads Prescription PDF
        MvcResult pdfRes = mockMvc.perform(get("/api/v1/patient/prescriptions/" + prescriptionId + "/pdf")
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();
        byte[] pdfBytes = pdfRes.getResponse().getContentAsByteArray();
        assertThat(new String(pdfBytes, 0, 4, StandardCharsets.US_ASCII)).isEqualTo("%PDF");

        // Patient 1 downloads Lab Report; Patient 2 is forbidden
        mockMvc.perform(get("/api/v1/patient/lab-reports/" + reportId + "/download")
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF));

        mockMvc.perform(get("/api/v1/patient/lab-reports/" + reportId + "/download")
                        .header("Authorization", "Bearer " + patient2Token))
                .andExpect(status().isForbidden());

        // Patient 1 has unread notifications from Appointment Confirmed + Lab Report + Prescription
        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(3));
    }

    private String login(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of("email", email, "password", password));
        MvcResult res = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }
}
