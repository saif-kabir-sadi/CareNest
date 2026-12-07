package com.carenest.backend.repository;

import com.carenest.backend.model.DoctorSchedule;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.DayOfWeek;
import java.util.List;

@Repository
public interface DoctorScheduleRepository extends JpaRepository<DoctorSchedule, Long> {

    @EntityGraph(attributePaths = {"doctor", "doctor.user", "hospital"})
    List<DoctorSchedule> findByDoctorIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(Long doctorId);

    @EntityGraph(attributePaths = {"doctor", "doctor.user", "hospital"})
    List<DoctorSchedule> findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTimeAsc(Long doctorId, DayOfWeek dayOfWeek);

    long countByHospitalIdAndActiveTrue(Long hospitalId);
}
