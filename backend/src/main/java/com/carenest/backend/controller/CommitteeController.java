package com.carenest.backend.controller;

import com.carenest.backend.dto.CommitteeOverviewDto;
import com.carenest.backend.dto.CreateDoctorRequestDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.DoctorScheduleDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.DoctorScheduleService;
import com.carenest.backend.service.DoctorService;
import com.carenest.backend.service.HospitalService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/committee")
@PreAuthorize("hasRole('HOSPITAL_COMMITTEE')")
public class CommitteeController {

    private final HospitalService hospitalService;
    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;

    public CommitteeController(HospitalService hospitalService,
                               DoctorService doctorService,
                               DoctorScheduleService doctorScheduleService) {
        this.hospitalService = hospitalService;
        this.doctorService = doctorService;
        this.doctorScheduleService = doctorScheduleService;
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
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createDoctor(hospitalId, request));
    }

    @PatchMapping("/doctors/{doctorId}/status")
    public ResponseEntity<DoctorDto> toggleDoctorStatus(@PathVariable Long doctorId,
                                                        @RequestBody Map<String, Boolean> body) {
        Long hospitalId = SecurityUtils.requireHospitalScope();
        boolean active = body.getOrDefault("active", true);
        return ResponseEntity.ok(doctorService.updateDoctorActiveStatus(hospitalId, doctorId, active));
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
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createLabAssistant(hospitalId, request));
    }
}
