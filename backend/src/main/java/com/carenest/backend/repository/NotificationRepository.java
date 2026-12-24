package com.carenest.backend.repository;

import com.carenest.backend.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    Page<Notification> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    long countByUserIdAndReadFalse(Long userId);

    String ANNOUNCEMENT_RECIPIENTS = """
            FROM users u
            WHERE u.active = true AND u.role = :role
              AND (
                  :networkWide = true
                  OR (:visitRequired = false AND u.hospital_id = :hospitalId)
                  OR (:visitRequired = true AND EXISTS (
                      SELECT 1 FROM appointments a
                      WHERE a.patient_id = u.id AND a.hospital_id = :hospitalId AND a.status <> 'CANCELLED'
                  ))
              )
            """;

    @Query(value = "SELECT COUNT(*) " + ANNOUNCEMENT_RECIPIENTS, nativeQuery = true)
    long countAnnouncementRecipients(@Param("role") String role, @Param("networkWide") boolean networkWide,
                                     @Param("visitRequired") boolean visitRequired, @Param("hospitalId") long hospitalId);

    @Modifying
    @Query(value = """
            INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
            SELECT u.id, :title, :message, 'ANNOUNCEMENT', false, CURRENT_TIMESTAMP
            """ + ANNOUNCEMENT_RECIPIENTS, nativeQuery = true)
    int insertAnnouncements(@Param("role") String role, @Param("networkWide") boolean networkWide,
                            @Param("visitRequired") boolean visitRequired, @Param("hospitalId") long hospitalId,
                            @Param("title") String title, @Param("message") String message);
}
