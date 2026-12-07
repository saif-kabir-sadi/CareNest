package com.carenest.backend.controller;

import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.HospitalDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.service.HospitalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
public class PlatformAdminController {

    private final HospitalService hospitalService;

    public PlatformAdminController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @PostMapping("/hospitals")
    public ResponseEntity<HospitalDto> createHospital(@Valid @RequestBody HospitalDto hospitalDto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.createHospital(hospitalDto));
    }

    @PutMapping("/hospitals/{hospitalId}")
    public ResponseEntity<HospitalDto> updateHospital(@PathVariable Long hospitalId,
                                                      @Valid @RequestBody HospitalDto hospitalDto) {
        return ResponseEntity.ok(hospitalService.updateHospital(hospitalId, hospitalDto));
    }

    @PostMapping("/hospitals/{hospitalId}/committee")
    public ResponseEntity<UserSummaryDto> createCommitteeMember(@PathVariable Long hospitalId,
                                                                @Valid @RequestBody CreateStaffRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hospitalService.createCommitteeMember(hospitalId, request));
    }
}
