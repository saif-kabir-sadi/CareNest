package com.carenest.backend.repository;

import com.carenest.backend.model.Prescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient", "appointment"})
    Optional<Prescription> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient", "appointment"})
    Optional<Prescription> findByAppointmentId(Long appointmentId);

    boolean existsByAppointmentId(Long appointmentId);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient", "appointment"})
    Page<Prescription> findByPatientIdAndHospitalIdOrderByCreatedAtDesc(Long patientId, Long hospitalId, Pageable pageable);

    @EntityGraph(attributePaths = {"appointment", "hospital", "doctor", "doctor.user", "patient"})
    Page<Prescription> findByPatientIdOrderByCreatedAtDesc(Long patientId, Pageable pageable);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient", "appointment"})
    Page<Prescription> findByDoctorIdOrderByCreatedAtDesc(Long doctorId, Pageable pageable);
}
