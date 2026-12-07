package com.carenest.backend.repository;

import com.carenest.backend.model.DoctorProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorProfileRepository extends JpaRepository<DoctorProfile, Long> {

    @EntityGraph(attributePaths = {"user", "hospital"})
    Optional<DoctorProfile> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user", "hospital"})
    Optional<DoctorProfile> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"user", "hospital"})
    Page<DoctorProfile> findByHospitalId(Long hospitalId, Pageable pageable);

    @EntityGraph(attributePaths = {"user", "hospital"})
    @Query("""
            SELECT d FROM DoctorProfile d
            JOIN d.user u
            WHERE d.hospital.id = :hospitalId
              AND d.active = true
              AND u.active = true
              AND (:specialization = '' OR LOWER(d.specialization) = LOWER(:specialization))
              AND (:search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<DoctorProfile> searchActiveDoctorsByHospital(@Param("hospitalId") Long hospitalId,
                                                      @Param("specialization") String specialization,
                                                      @Param("search") String search,
                                                      Pageable pageable);

    @Query("""
            SELECT DISTINCT d.specialization FROM DoctorProfile d
            WHERE d.hospital.id = :hospitalId AND d.active = true
            ORDER BY d.specialization ASC
            """)
    List<String> findDistinctSpecializationsByHospital(@Param("hospitalId") Long hospitalId);

    long countByHospitalIdAndActiveTrue(Long hospitalId);
}
