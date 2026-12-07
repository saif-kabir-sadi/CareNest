package com.carenest.backend.repository;

import com.carenest.backend.model.Hospital;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    boolean existsByCodeIgnoreCase(String code);

    @Query("""
            SELECT h FROM Hospital h
            WHERE h.active = true
              AND (:city = '' OR LOWER(h.city) = LOWER(:city))
              AND (:search = '' OR LOWER(h.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(h.address) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<Hospital> searchActiveHospitals(@Param("city") String city,
                                         @Param("search") String search,
                                         Pageable pageable);
}
