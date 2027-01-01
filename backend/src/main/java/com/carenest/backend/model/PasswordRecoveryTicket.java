package com.carenest.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "password_recovery_tickets")
public class PasswordRecoveryTicket {
    @Id
    @Column(length = 64)
    private String digest;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false, unique = true)
    private User patient;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    protected PasswordRecoveryTicket() {}

    public PasswordRecoveryTicket(String digest, User patient, Instant expiresAt) {
        this.digest = digest;
        this.patient = patient;
        this.expiresAt = expiresAt;
    }

    public Long patientId() {
        return patient.getId();
    }
}
