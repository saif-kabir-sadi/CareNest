package com.carenest.backend.controller;

import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.model.LabResultFlag;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.LabReportService;
import com.carenest.backend.service.PatientProfileService;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/lab")
@PreAuthorize("hasRole('LAB_ASSISTANT')")
public class LabAssistantController {

    private final LabReportService labReportService;
    private final PatientProfileService patientProfileService;

    public LabAssistantController(LabReportService labReportService,
                                  PatientProfileService patientProfileService) {
        this.labReportService = labReportService;
        this.patientProfileService = patientProfileService;
    }

    @GetMapping("/patients")
    public ResponseEntity<PageResponseDto<UserSummaryDto>> searchPatients(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("fullName").ascending());
        return ResponseEntity.ok(patientProfileService.searchHospitalPatients(SecurityUtils.requireHospitalScope(), search, true, pageable));
    }

    @GetMapping("/reports")
    public ResponseEntity<PageResponseDto<LabReportDto>> getHospitalReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(labReportService.getHospitalLabReports(hospitalId, pageable));
    }

    @PostMapping(value = "/reports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<LabReportDto> uploadReport(
            @RequestParam Long patientId,
            @RequestParam(required = false) Long appointmentId,
            @RequestParam String testName,
            @RequestParam(required = false) String testCategory,
            @RequestParam(required = false) String resultSummary,
            @RequestParam(required = false) String referenceRange,
            @RequestParam(required = false) LabResultFlag statusFlag,
            @RequestParam(required = false) String remarks,
            @RequestPart("file") MultipartFile file) {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        Long hospitalId = SecurityUtils.requireHospitalScope();
        return ResponseEntity.status(HttpStatus.CREATED).body(
                labReportService.uploadLabReport(
                        current.getId(), hospitalId, patientId, appointmentId,
                        testName, testCategory, resultSummary, referenceRange, statusFlag, remarks, file));
    }

    @GetMapping("/reports/{reportId}/download")
    public ResponseEntity<Resource> downloadReport(@PathVariable Long reportId) {
        LabReportService.LabReportDownload download = labReportService.downloadLabReport(
                reportId, SecurityUtils.getCurrentUser());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.fileName()).build().toString())
                .body(download.resource());
    }
}
