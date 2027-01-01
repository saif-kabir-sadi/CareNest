package com.carenest.backend.controller;

import com.carenest.backend.service.NotificationBroadcastService;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.service.NotificationBroadcastService.Audience;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications/broadcast")
@PreAuthorize("hasAnyRole('PLATFORM_ADMIN', 'HOSPITAL_COMMITTEE')")
public class NotificationBroadcastController {
    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationBroadcastController.class);

    public record BroadcastRequest(@NotNull Audience audience,
                                   @NotBlank @Size(max = 150) String title,
                                   @NotBlank @Size(max = 2000) String message,
                                   @NotNull @Positive Long expectedCount) {}

    public record RecipientCount(long count) {}

    private final NotificationBroadcastService broadcasts;

    public NotificationBroadcastController(NotificationBroadcastService broadcasts) {
        this.broadcasts = broadcasts;
    }

    @GetMapping("/recipients")
    public RecipientCount countRecipients(@RequestParam Audience audience) {
        return new RecipientCount(broadcasts.countRecipients(audience));
    }

    @PostMapping
    public RecipientCount send(@Valid @RequestBody BroadcastRequest request) {
        int count = broadcasts.send(request.audience(), request.title(), request.message(), request.expectedCount());
        var actor = SecurityUtils.getCurrentUser();
        LOGGER.info("security_event=announcement_delivered actorId={} hospitalId={} audience={} count={}",
                actor.getId(), actor.getHospitalId(), request.audience(), count);
        return new RecipientCount(count);
    }
}
