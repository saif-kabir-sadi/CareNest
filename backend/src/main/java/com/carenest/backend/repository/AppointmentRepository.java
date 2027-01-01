package com.carenest.backend.repository;

import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient"})
    Optional<Appointment> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient"})
    Page<Appointment> findByPatientIdOrderByAppointmentDateDescStartTimeDesc(Long patientId, Pageable pageable);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient"})
    @Query("""
            SELECT a FROM Appointment a
            WHERE a.doctor.id = :doctorId
              AND (:date IS NULL OR a.appointmentDate = :date)
              AND (:status IS NULL OR a.status = :status)
            ORDER BY a.appointmentDate ASC, a.startTime ASC, a.tokenNumber ASC
            """)
    Page<Appointment> findDoctorAppointments(@Param("doctorId") Long doctorId,
                                             @Param("date") LocalDate date,
                                             @Param("status") AppointmentStatus status,
                                             Pageable pageable);

    @EntityGraph(attributePaths = {"hospital", "doctor", "doctor.user", "patient"})
    @Query("""
            SELECT a FROM Appointment a
            WHERE a.hospital.id = :hospitalId
              AND (:date IS NULL OR a.appointmentDate = :date)
              AND (:status IS NULL OR a.status = :status)
            ORDER BY a.appointmentDate DESC, a.startTime ASC, a.tokenNumber ASC
            """)
    Page<Appointment> findHospitalAppointments(@Param("hospitalId") Long hospitalId,
                                               @Param("date") LocalDate date,
                                               @Param("status") AppointmentStatus status,
                                               Pageable pageable);

    @Query("""
            SELECT a.startTime, COUNT(a)
            FROM Appointment a
            WHERE a.doctor.id = :doctorId
              AND a.appointmentDate = :date
              AND a.status <> com.carenest.backend.model.AppointmentStatus.CANCELLED
            GROUP BY a.startTime
            """)
    List<Object[]> countActiveBookingsPerSlot(@Param("doctorId") Long doctorId,
                                              @Param("date") LocalDate date);

    @Query("""
            SELECT COUNT(a)
            FROM Appointment a
            WHERE a.doctor.id = :doctorId
              AND a.appointmentDate = :date
              AND a.startTime = :startTime
              AND a.status <> com.carenest.backend.model.AppointmentStatus.CANCELLED
            """)
    long countActiveBookingsForSlot(@Param("doctorId") Long doctorId,
                                    @Param("date") LocalDate date,
                                    @Param("startTime") LocalTime startTime);

    boolean existsByDoctorIdAndPatientIdAndAppointmentDateAndStartTimeAndStatusNot(
            Long doctorId, Long patientId, LocalDate appointmentDate, LocalTime startTime, AppointmentStatus status);

    @Query("""
            SELECT COALESCE(MAX(a.tokenNumber), 0)
            FROM Appointment a
            WHERE a.doctor.id = :doctorId
              AND a.appointmentDate = :date
            """)
    int findMaxTokenNumber(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    boolean existsByHospitalIdAndPatientIdAndStatusNot(Long hospitalId, Long patientId, AppointmentStatus status);

    boolean existsByHospitalIdAndDoctorUserIdAndPatientIdAndStatusNot(
            Long hospitalId, Long doctorUserId, Long patientId, AppointmentStatus status);

    long countByHospitalIdAndAppointmentDate(Long hospitalId, LocalDate date);

    @Query("""
            SELECT COUNT(a) FROM Appointment a
            WHERE (:hospitalId IS NULL OR a.hospital.id = :hospitalId)
              AND a.appointmentDate = :date
              AND a.status <> com.carenest.backend.model.AppointmentStatus.CANCELLED
            """)
    long countActivity(@Param("hospitalId") Long hospitalId, @Param("date") LocalDate date);

    long countByHospitalIdAndStatus(Long hospitalId, AppointmentStatus status);
}
