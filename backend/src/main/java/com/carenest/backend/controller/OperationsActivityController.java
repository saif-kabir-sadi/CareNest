package com.carenest.backend.controller;

import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.OperationsActivityService;
import com.carenest.backend.service.OperationsActivityService.Day;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class OperationsActivityController {
    private final OperationsActivityService activity;

    public OperationsActivityController(OperationsActivityService activity) {
        this.activity = activity;
    }

    @GetMapping("/api/v1/committee/activity")
    @PreAuthorize("hasRole('HOSPITAL_COMMITTEE')")
    public List<Day> hospitalActivity() {
        return activity.lastSevenDays(SecurityUtils.requireHospitalScope());
    }

    @GetMapping("/api/v1/admin/activity")
    @PreAuthorize("hasRole('PLATFORM_ADMIN')")
    public List<Day> networkActivity() {
        return activity.lastSevenDays(null);
    }
}
