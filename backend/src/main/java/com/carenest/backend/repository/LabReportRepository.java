package com.carenest.backend.repository;

import com.carenest.backend.model.LabReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

@Repository
public interface LabReportRepository extends JpaRepository<LabReport, Long> {

    @EntityGraph(attributePaths = {"hospital", "patient", "uploadedBy", "appointment"})
    Optional<LabReport> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"hospital", "patient", "uploadedBy", "appointment"})
    Page<LabReport> findByPatientIdAndHospitalIdOrderByUploadedAtDesc(Long patientId, Long hospitalId, Pageable pageable);

    @EntityGraph(attributePaths = {"hospital", "patient", "appointment", "uploadedBy"})
    Page<LabReport> findByPatientIdOrderByUploadedAtDesc(Long patientId, Pageable pageable);

    @EntityGraph(attributePaths = {"hospital", "patient", "uploadedBy", "appointment"})
    Page<LabReport> findByHospitalIdOrderByUploadedAtDesc(Long hospitalId, Pageable pageable);

    @Query("""
            SELECT COUNT(r) FROM LabReport r
            WHERE (:hospitalId IS NULL OR r.hospital.id = :hospitalId)
              AND r.uploadedAt >= :start AND r.uploadedAt < :end
            """)
    long countActivity(@Param("hospitalId") Long hospitalId, @Param("start") Instant start, @Param("end") Instant end);

    long countByHospitalId(Long hospitalId);
}
