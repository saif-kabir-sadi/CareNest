package com.carenest.backend.controller;

import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.DoctorScheduleDto;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.DoctorScheduleService;
import com.carenest.backend.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorScheduleController {

    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;

    public DoctorScheduleController(DoctorService doctorService,
                                    DoctorScheduleService doctorScheduleService) {
        this.doctorService = doctorService;
        this.doctorScheduleService = doctorScheduleService;
    }

    @GetMapping("/profile")
    public ResponseEntity<DoctorDto> getMyProfile() {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        return ResponseEntity.ok(doctorService.getDoctorByUserId(current.getId()));
    }

    @GetMapping("/schedules")
    public ResponseEntity<List<DoctorScheduleDto>> getMySchedules() {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        DoctorDto doctor = doctorService.getDoctorByUserId(current.getId());
        return ResponseEntity.ok(doctorScheduleService.getDoctorSchedules(doctor.getId()));
    }

    @PostMapping("/schedules")
    public ResponseEntity<DoctorScheduleDto> addMySchedule(@Valid @RequestBody DoctorScheduleDto dto) {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        DoctorDto doctor = doctorService.getDoctorByUserId(current.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(doctorScheduleService.addScheduleForDoctor(doctor.getId(), current.getHospitalId(), dto));
    }

    @DeleteMapping("/schedules/{scheduleId}")
    public ResponseEntity<Void> deleteMySchedule(@PathVariable Long scheduleId) {
        UserPrincipal current = SecurityUtils.getCurrentUser();
        doctorScheduleService.deleteSchedule(scheduleId, current.getHospitalId(), current.getId(), false);
        return ResponseEntity.noContent().build();
    }
}
