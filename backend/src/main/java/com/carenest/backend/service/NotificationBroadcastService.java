package com.carenest.backend.service;

import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.model.Role;
import com.carenest.backend.repository.NotificationRepository;
import com.carenest.backend.security.SecurityUtils;
import com.carenest.backend.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationBroadcastService {
    public enum Audience { PATIENTS, DOCTORS, LAB_ASSISTANTS, COMMITTEES }

    private record Recipients(Role role, boolean networkWide, boolean visitRequired, long hospitalId) {}

    private final NotificationRepository notifications;

    public NotificationBroadcastService(NotificationRepository notifications) {
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public long countRecipients(Audience audience) {
        Recipients recipients = resolveRecipients(audience);
        return notifications.countAnnouncementRecipients(recipients.role().name(), recipients.networkWide(),
                recipients.visitRequired(), recipients.hospitalId());
    }

    @Transactional
    public int send(Audience audience, String title, String message, long expectedCount) {
        Recipients recipients = resolveRecipients(audience);
        int sent = notifications.insertAnnouncements(recipients.role().name(), recipients.networkWide(),
                recipients.visitRequired(), recipients.hospitalId(), title.strip(), message.strip());
        if (sent != expectedCount) {
            throw new BadRequestException("The audience size changed. Review the recipient count and confirm again.");
        }
        return sent;
    }

    private Recipients resolveRecipients(Audience audience) {
        UserPrincipal sender = SecurityUtils.getCurrentUser();
        if (!sender.isEnabled()) {
            throw new ForbiddenOperationException("This account cannot send notifications");
        }
        if (sender.getRole() == Role.PLATFORM_ADMIN) {
            return switch (audience) {
                case PATIENTS -> new Recipients(Role.PATIENT, true, false, 0);
                case COMMITTEES -> new Recipients(Role.HOSPITAL_COMMITTEE, true, false, 0);
                default -> throw new ForbiddenOperationException("Platform admins may notify patients or hospital committees");
            };
        }
        if (sender.getRole() == Role.HOSPITAL_COMMITTEE) {
            long hospitalId = SecurityUtils.requireHospitalScope();
            return switch (audience) {
                case PATIENTS -> new Recipients(Role.PATIENT, false, true, hospitalId);
                case DOCTORS -> new Recipients(Role.DOCTOR, false, false, hospitalId);
                case LAB_ASSISTANTS -> new Recipients(Role.LAB_ASSISTANT, false, false, hospitalId);
                default -> throw new ForbiddenOperationException("Hospital committees may notify their own doctors, lab assistants or patients");
            };
        }
        throw new ForbiddenOperationException("This role cannot send announcements");
    }
}
