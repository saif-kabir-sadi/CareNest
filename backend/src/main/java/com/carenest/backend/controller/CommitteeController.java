package com.carenest.backend.controller;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CommitteeOverviewDto;
import com.carenest.backend.dto.CreateDoctorRequestDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.DoctorScheduleDto;
import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.AppointmentService;
import com.carenest.backend.service.DoctorScheduleService;
import com.carenest.backend.service.DoctorService;
import com.carenest.backend.service.HospitalService;
import com.carenest.backend.service.LabReportService;
import com.carenest.backend.service.PatientProfileService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/committee")
@PreAuthorize("hasRole('HOSPITAL_COMMITTEE')")
public class CommitteeController {
    private static final Logger LOGGER = LoggerFactory.getLogger(CommitteeController.class);


    private final HospitalService hospitalService;
    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;
    private final AppointmentService appointmentService;
    private final LabReportService labReportService;
    private final PatientProfileService patientProfileService;

    public CommitteeController(HospitalService hospitalService,
                               DoctorService doctorService,
                               DoctorScheduleService doctorScheduleService,
                               AppointmentService appointmentService,
                               LabReportService labReportService,
                               PatientProfileService patientProfileService) {
        this.hospitalService = hospitalService;
        this.doctorService = doctorService;
        this.doctorScheduleService = doctorScheduleService;
        this.appointmentService = appointmentService;
        this.labReportService = labReportService;
        this.patientProfileService = patientProfileService;
    }

    @GetMapping("/overview")
    public ResponseEntity<CommitteeOverviewDto> getOverview() {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        return ResponseEntity.ok(hospitalService.getCommitteeOverview(hospitalId));
    }

    @GetMapping("/doctors")
    public ResponseEntity<PageResponseDto<DoctorDto>> getDoctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("id").descending());
        return ResponseEntity.ok(doctorService.getHospitalDoctorsForCommittee(hospitalId, pageable));
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorDto> addDoctor(@Valid @RequestBody CreateDoctorRequestDto request) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        DoctorDto result = doctorService.createDoctor(hospitalId, request);
        LOGGER.info("security_event=doctor_account_created actorId={} hospitalId={} doctorId={}",
                SecurityUtils.getCurrentUser().getId(), hospitalId, result.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PatchMapping("/doctors/{doctorId}/status")
    public ResponseEntity<DoctorDto> toggleDoctorStatus(@PathVariable Long doctorId,
                                                        @RequestBody Map<String, Boolean> body) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        boolean active = body.getOrDefault("active", true);
        DoctorDto result = doctorService.updateDoctorActiveStatus(hospitalId, doctorId, active);
        LOGGER.info("security_event=doctor_status_changed actorId={} hospitalId={} doctorId={} active={}",
                SecurityUtils.getCurrentUser().getId(), hospitalId, doctorId, active);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/doctors/{doctorId}/schedules")
    public ResponseEntity<DoctorScheduleDto> addScheduleForDoctor(@PathVariable Long doctorId,
                                                                  @Valid @RequestBody DoctorScheduleDto dto) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorScheduleService.addScheduleForDoctor(doctorId, hospitalId, dto));
    }

    @DeleteMapping("/schedules/{scheduleId}")
    public ResponseEntity<Void> deleteSchedule(@PathVariable Long scheduleId) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        doctorScheduleService.deleteSchedule(scheduleId, hospitalId, SecurityUtils.getCurrentUser().getId(), true);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/lab-assistants")
    public ResponseEntity<PageResponseDto<UserSummaryDto>> getLabAssistants(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("id").descending());
        return ResponseEntity.ok(doctorService.getHospitalLabAssistants(hospitalId, pageable));
    }

    @PostMapping("/lab-assistants")
    public ResponseEntity<UserSummaryDto> addLabAssistant(@Valid @RequestBody CreateStaffRequestDto request) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        UserSummaryDto result = doctorService.createLabAssistant(hospitalId, request);
        LOGGER.info("security_event=lab_account_created actorId={} hospitalId={} accountId={}",
                SecurityUtils.getCurrentUser().getId(), hospitalId, result.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @GetMapping("/appointments")
    public ResponseEntity<PageResponseDto<AppointmentDto>> getAppointments(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(appointmentService.getHospitalAppointments(hospitalId, date, status, pageable));
    }

    @PatchMapping("/appointments/{appointmentId}/status")
    public ResponseEntity<AppointmentDto> updateAppointmentStatus(@PathVariable Long appointmentId,
                                                                  @RequestBody Map<String, String> body) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        AppointmentStatus status = AppointmentStatus.valueOf(body.get("status").toUpperCase());
        String notes = body.get("committeeNotes");
        return ResponseEntity.ok(appointmentService.updateStatusByCommittee(hospitalId, appointmentId, status, notes));
    }

    @GetMapping("/lab-reports")
    public ResponseEntity<PageResponseDto<LabReportDto>> getLabReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        Pageable pageable = PageRequest.of(page, Math.min(size, 50));
        return ResponseEntity.ok(labReportService.getHospitalLabReports(hospitalId, pageable));
    }

    @GetMapping("/patients")
    public ResponseEntity<PageResponseDto<UserSummaryDto>> searchPatients(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("fullName").ascending());
        return ResponseEntity.ok(patientProfileService.searchHospitalPatients(SecurityUtils.requireHospitalScope(), search, false, pageable));
    }
}
