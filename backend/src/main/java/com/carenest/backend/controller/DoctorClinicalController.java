package com.carenest.backend.controller;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CreatePrescriptionRequestDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientClinicalSummaryDto;
import com.carenest.backend.dto.PrescriptionDto;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.AppointmentService;
import com.carenest.backend.service.LabReportService;
import com.carenest.backend.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorClinicalController {

    private final AppointmentService appointmentService;
    private final PrescriptionService prescriptionService;
    private final LabReportService labReportService;

    public DoctorClinicalController(AppointmentService appointmentService,
                                    PrescriptionService prescriptionService,
                                    LabReportService labReportService) {
        this.appointmentService = appointmentService;
        this.prescriptionService = prescriptionService;
        this.labReportService = labReportService;
    }

    @GetMapping("/appointments")
    public ResponseEntity<PageResponseDto<AppointmentDto>> getAppointments(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(appointmentService.getDoctorAppointments(
                SecurityUtils.getCurrentUser().getId(), date, status, pageable));
    }

    @GetMapping("/appointments/{appointmentId}/patient-summary")
    public ResponseEntity<PatientClinicalSummaryDto> getPatientSummary(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(prescriptionService.getPatientClinicalSummary(
                SecurityUtils.getCurrentUser().getId(), appointmentId));
    }

    @PatchMapping("/appointments/{appointmentId}/status")
    public ResponseEntity<AppointmentDto> updateAppointmentStatus(@PathVariable Long appointmentId,
                                                                  @RequestBody Map<String, String> body) {
        AppointmentStatus status = AppointmentStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(appointmentService.updateStatusByDoctor(
                SecurityUtils.getCurrentUser().getId(), appointmentId, status));
    }

    @PostMapping("/appointments/{appointmentId}/prescription")
    public ResponseEntity<PrescriptionDto> createPrescription(@PathVariable Long appointmentId,
                                                              @Valid @RequestBody CreatePrescriptionRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                prescriptionService.createPrescription(SecurityUtils.getCurrentUser().getId(), appointmentId, request));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<PageResponseDto<PrescriptionDto>> getMyIssuedPrescriptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(prescriptionService.getDoctorPrescriptions(
                SecurityUtils.getCurrentUser().getId(), pageable));
    }

    @GetMapping("/prescriptions/{prescriptionId}/pdf")
    public ResponseEntity<byte[]> downloadPrescriptionPdf(@PathVariable Long prescriptionId) {
        byte[] pdfBytes = prescriptionService.generatePrescriptionPdf(prescriptionId, SecurityUtils.getCurrentUser());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("carenest_prescription_" + prescriptionId + ".pdf")
                                .build().toString())
                .body(pdfBytes);
    }

    @GetMapping("/lab-reports/{reportId}/download")
    public ResponseEntity<Resource> downloadPatientLabReport(@PathVariable Long reportId) {
        LabReportService.LabReportDownload download = labReportService.downloadLabReport(
                reportId, SecurityUtils.getCurrentUser());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.fileName()).build().toString())
                .body(download.resource());
    }
}
