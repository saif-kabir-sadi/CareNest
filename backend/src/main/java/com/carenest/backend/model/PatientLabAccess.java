package com.carenest.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "patient_lab_access", uniqueConstraints =
        @UniqueConstraint(name = "uq_patient_lab_access", columnNames = {"patient_id", "hospital_id"}))
public class PatientLabAccess {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hospital_id", nullable = false)
    private Hospital hospital;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    protected PatientLabAccess() {}

    public PatientLabAccess(User patient, Hospital hospital, Instant expiresAt) {
        this.patient = patient;
        this.hospital = hospital;
        this.expiresAt = expiresAt;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void extendUntil(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }
}
