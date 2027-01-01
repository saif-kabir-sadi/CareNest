package com.carenest.backend.controller;

import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.PatientLabAccessService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/patient/lab-access")
@PreAuthorize("hasRole('PATIENT')")
public class PatientLabAccessController {
    private static final Logger LOGGER = LoggerFactory.getLogger(PatientLabAccessController.class);
    private final PatientLabAccessService access;

    public PatientLabAccessController(PatientLabAccessService access) {
        this.access = access;
    }

    record Grant(Instant expiresAt) {}

    @GetMapping("/{hospitalId}")
    public Grant get(@PathVariable Long hospitalId) {
        return new Grant(access.expiresAt(SecurityUtils.getCurrentUser().getId(), hospitalId));
    }

    @PutMapping("/{hospitalId}")
    public Grant allow(@PathVariable Long hospitalId) {
        Long patientId = SecurityUtils.getCurrentUser().getId();
        Instant expiry = access.allow(patientId, hospitalId);
        LOGGER.info("security_event=lab_access_granted actorId={} hospitalId={}", patientId, hospitalId);
        return new Grant(expiry);
    }

    @DeleteMapping("/{hospitalId}")
    public ResponseEntity<Void> revoke(@PathVariable Long hospitalId) {
        Long patientId = SecurityUtils.getCurrentUser().getId();
        access.revoke(patientId, hospitalId);
        LOGGER.info("security_event=lab_access_revoked actorId={} hospitalId={}", patientId, hospitalId);
        return ResponseEntity.noContent().build();
    }
}
