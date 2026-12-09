package com.carenest.backend.service;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CreateAppointmentRequestDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.model.AppointmentStatus;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface AppointmentService {

    AppointmentDto bookAppointment(Long patientUserId, CreateAppointmentRequestDto request);

    PageResponseDto<AppointmentDto> getPatientAppointments(Long patientUserId, Pageable pageable);

    AppointmentDto cancelPatientAppointment(Long patientUserId, Long appointmentId);

    PageResponseDto<AppointmentDto> getDoctorAppointments(Long doctorUserId, LocalDate date,
                                                          AppointmentStatus status, Pageable pageable);

    AppointmentDto updateStatusByDoctor(Long doctorUserId, Long appointmentId, AppointmentStatus status);

    PageResponseDto<AppointmentDto> getHospitalAppointments(Long hospitalId, LocalDate date,
                                                            AppointmentStatus status, Pageable pageable);

    AppointmentDto updateStatusByCommittee(Long hospitalId, Long appointmentId,
                                           AppointmentStatus status, String committeeNotes);
}
