package com.carenest.backend.repository;

import com.carenest.backend.model.PatientProfile;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PatientProfileRepository extends JpaRepository<PatientProfile, Long> {

    @EntityGraph(attributePaths = "user")
    Optional<PatientProfile> findByUserId(Long userId);
}
