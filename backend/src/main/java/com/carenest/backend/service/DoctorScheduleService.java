package com.carenest.backend.service;

import com.carenest.backend.dto.AvailableSlotDto;
import com.carenest.backend.dto.DoctorScheduleDto;

import java.time.LocalDate;
import java.util.List;

public interface DoctorScheduleService {

    List<DoctorScheduleDto> getDoctorSchedules(Long doctorId);

    DoctorScheduleDto addScheduleForDoctor(Long doctorId, Long actorHospitalId, DoctorScheduleDto dto);

    void deleteSchedule(Long scheduleId, Long actorHospitalId, Long actorDoctorUserId, boolean isCommittee);

    List<AvailableSlotDto> getAvailableSlots(Long doctorId, LocalDate date);
}
