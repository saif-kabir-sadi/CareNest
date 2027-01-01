package com.carenest.backend.controller;

import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.HospitalDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.service.HospitalService;
import com.carenest.backend.security.SecurityUtils;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('PLATFORM_ADMIN')")
public class PlatformAdminController {
    private static final Logger LOGGER = LoggerFactory.getLogger(PlatformAdminController.class);


    private final HospitalService hospitalService;

    public PlatformAdminController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @GetMapping("/hospitals")
    public PageResponseDto<HospitalDto> getHospitals(@RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        return hospitalService.getHospitals(PageRequest.of(page, Math.min(size, 50), Sort.by("name", "id")));
    }

    public record HospitalStatusRequest(@NotNull Boolean active) {}

    @PatchMapping("/hospitals/{hospitalId}/status")
    public HospitalDto updateHospitalStatus(@PathVariable Long hospitalId,
                                            @Valid @RequestBody HospitalStatusRequest request) {
        HospitalDto result = hospitalService.setHospitalActive(hospitalId, request.active());
        LOGGER.info("security_event=hospital_status_changed actorId={} hospitalId={} active={}",
                SecurityUtils.getCurrentUser().getId(), hospitalId, result.isActive());
        return result;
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
        UserSummaryDto result = hospitalService.createCommitteeMember(hospitalId, request);
        LOGGER.info("security_event=committee_account_created actorId={} hospitalId={} accountId={}",
                SecurityUtils.getCurrentUser().getId(), hospitalId, result.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }
}
