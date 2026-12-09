package com.carenest.backend.service;

import com.carenest.backend.dto.NotificationDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.model.User;
import org.springframework.data.domain.Pageable;

public interface NotificationService {

    void notifyUser(User user, String title, String message, String type, Long referenceId);

    PageResponseDto<NotificationDto> getMyNotifications(Long userId, Pageable pageable);

    long getUnreadCount(Long userId);

    void markAsRead(Long userId, Long notificationId);

    void markAllAsRead(Long userId);
}
