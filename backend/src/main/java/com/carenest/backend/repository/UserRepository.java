package com.carenest.backend.repository;

import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    @EntityGraph(attributePaths = "hospital")
    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @EntityGraph(attributePaths = "hospital")
    Page<User> findByHospitalIdAndRole(Long hospitalId, Role role, Pageable pageable);

    long countByHospitalIdAndRoleAndActiveTrue(Long hospitalId, Role role);

    @EntityGraph(attributePaths = "hospital")
    Page<User> findByRole(Role role, Pageable pageable);
}
