package com.carenest.backend.controller;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CreateAppointmentRequestDto;
import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientProfileDto;
import com.carenest.backend.dto.PrescriptionDto;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.AppointmentService;
import com.carenest.backend.service.LabReportService;
import com.carenest.backend.service.PatientProfileService;
import com.carenest.backend.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/patient")
@PreAuthorize("hasRole('PATIENT')")
public class PatientController {

    private final PatientProfileService patientProfileService;
    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;
    private final LabReportService labReportService;

    public PatientController(PatientProfileService patientProfileService,
                             AppointmentService appointmentService,
                             PrescriptionService prescriptionService,
                             LabReportService labReportService) {
        this.patientProfileService = patientProfileService;
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
        this.labReportService = labReportService;
    }

    @GetMapping("/profile")
    public ResponseEntity<PatientProfileDto> getProfile() {
        return ResponseEntity.ok(patientProfileService.getMyProfile(SecurityUtils.getCurrentUser().getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<PatientProfileDto> updateProfile(@RequestBody PatientProfileDto request) {
        return ResponseEntity.ok(patientProfileService.updateMyProfile(SecurityUtils.getCurrentUser().getId(), request));
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentDto> bookAppointment(@Valid @RequestBody CreateAppointmentRequestDto request) {
        Long patientId = SecurityUtils.getCurrentUser().getId();
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.bookAppointment(patientId, request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<PageResponseDto<AppointmentDto>> getMyAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(appointmentService.getPatientAppointments(SecurityUtils.getCurrentUser().getId(), pageable));
    }

    @PatchMapping("/appointments/{appointmentId}/cancel")
    public ResponseEntity<AppointmentDto> cancelAppointment(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(
                appointmentService.cancelPatientAppointment(SecurityUtils.getCurrentUser().getId(), appointmentId));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<PageResponseDto<PrescriptionDto>> getMyPrescriptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(
                prescriptionService.getPatientPrescriptions(SecurityUtils.getCurrentUser().getId(), pageable));
    }

    @GetMapping("/prescriptions/{prescriptionId}")
    public ResponseEntity<PrescriptionDto> getPrescription(@PathVariable Long prescriptionId) {
        return ResponseEntity.ok(prescriptionService.getPrescriptionById(prescriptionId, SecurityUtils.getCurrentUser()));
    }

    @GetMapping("/prescriptions/{prescriptionId}/pdf")
    public ResponseEntity<byte[]> downloadPrescriptionPdf(@PathVariable Long prescriptionId) {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        byte[] pdfBytes = prescriptionService.generatePrescriptionPdf(prescriptionId, current);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename("carenest_prescription_" + prescriptionId + ".pdf")
                .build());
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }

    @GetMapping("/lab-reports")
    public ResponseEntity<PageResponseDto<LabReportDto>> getMyLabReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(labReportService.getPatientLabReports(SecurityUtils.getCurrentUser().getId(), pageable));
    }

    @GetMapping("/lab-reports/{reportId}/download")
    public ResponseEntity<Resource> downloadLabReport(@PathVariable Long reportId) {
        LabReportService.LabReportDownload download = labReportService.downloadLabReport(
                reportId, SecurityUtils.getCurrentUser());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.fileName()).build().toString())
                .body(download.resource());
    }
}
