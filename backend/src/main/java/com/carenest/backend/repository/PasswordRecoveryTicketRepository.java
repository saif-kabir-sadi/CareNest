package com.carenest.backend.repository;

import com.carenest.backend.model.PasswordRecoveryTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;

public interface PasswordRecoveryTicketRepository extends JpaRepository<PasswordRecoveryTicket, String> {
    @Modifying
    @Query("DELETE FROM PasswordRecoveryTicket t WHERE t.patient.id = :patientId")
    void deleteForPatient(Long patientId);

    @Modifying
    @Query("DELETE FROM PasswordRecoveryTicket t WHERE t.digest = :digest AND t.expiresAt > :now")
    int consume(String digest, Instant now);
}
