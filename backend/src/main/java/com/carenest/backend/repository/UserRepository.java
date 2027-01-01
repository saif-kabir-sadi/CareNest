package com.carenest.backend.repository;

import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    @EntityGraph(attributePaths = "hospital")
    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByGoogleSubject(String googleSubject);

    boolean existsByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = "hospital")
    Page<User> findByHospitalIdAndRole(Long hospitalId, Role role, Pageable pageable);

    long countByHospitalIdAndRoleAndActiveTrue(Long hospitalId, Role role);

    @EntityGraph(attributePaths = "hospital")
    Page<User> findByRole(Role role, Pageable pageable);

    @Query("""
            SELECT u FROM User u
            WHERE u.role = com.carenest.backend.model.Role.PATIENT
              AND u.active = true
              AND EXISTS (
                  SELECT 1 FROM Appointment a
                  WHERE a.patient.id = u.id AND a.hospital.id = :hospitalId
                    AND a.status <> com.carenest.backend.model.AppointmentStatus.CANCELLED
              )
              AND (:search = '' OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(u.phone, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<User> searchHospitalPatients(@Param("hospitalId") Long hospitalId, @Param("search") String search, Pageable pageable);
}
