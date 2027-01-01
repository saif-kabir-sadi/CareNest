package com.carenest.backend.repository;

import com.carenest.backend.model.PatientLabAccess;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface PatientLabAccessRepository extends JpaRepository<PatientLabAccess, Long> {
    Optional<PatientLabAccess> findByPatientIdAndHospitalId(Long patientId, Long hospitalId);

    boolean existsByPatientIdAndHospitalIdAndExpiresAtAfter(Long patientId, Long hospitalId, Instant now);
}
