package com.carenest.backend.service.implementation;

import com.carenest.backend.config.CacheConfig;
import com.carenest.backend.dto.AvailableSlotDto;
import com.carenest.backend.dto.DoctorScheduleDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.DoctorSchedule;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.DoctorScheduleRepository;
import com.carenest.backend.service.DoctorScheduleService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DoctorScheduleServiceImplement implements DoctorScheduleService {

    private final DoctorScheduleRepository scheduleRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final AppointmentRepository appointmentRepository;

    public DoctorScheduleServiceImplement(DoctorScheduleRepository scheduleRepository,
                                          DoctorProfileRepository doctorProfileRepository,
                                          AppointmentRepository appointmentRepository) {
        this.scheduleRepository = scheduleRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = CacheConfig.SCHEDULES_CACHE, key = "#doctorId")
    public List<DoctorScheduleDto> getDoctorSchedules(Long doctorId) {
        return scheduleRepository.findByDoctorIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(doctorId)
                .stream()
                .map(DoctorScheduleDto::from)
                .toList();
    }

    @Override
    @Transactional
    @CacheEvict(value = CacheConfig.SCHEDULES_CACHE, key = "#doctorId")
    public DoctorScheduleDto addScheduleForDoctor(Long doctorId, Long actorHospitalId, DoctorScheduleDto dto) {
        DoctorProfile doctor = doctorProfileRepository.findWithDetailsById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));

        if (!doctor.getHospital().getId().equals(actorHospitalId)) {
            throw new ForbiddenOperationException("Cannot modify schedules for a doctor in another hospital");
        }

        if (!dto.getEndTime().isAfter(dto.getStartTime())) {
            throw new BadRequestException("End time must be after start time");
        }

        List<DoctorSchedule> existing = scheduleRepository
                .findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTimeAsc(doctorId, dto.getDayOfWeek());
        for (DoctorSchedule block : existing) {
            boolean overlaps = dto.getStartTime().isBefore(block.getEndTime())
                    && dto.getEndTime().isAfter(block.getStartTime());
            if (overlaps) {
                throw new BadRequestException("Schedule overlaps with existing time block on " + dto.getDayOfWeek());
            }
        }

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setDoctor(doctor);
        schedule.setHospital(doctor.getHospital());
        schedule.setDayOfWeek(dto.getDayOfWeek());
        schedule.setStartTime(dto.getStartTime());
        schedule.setEndTime(dto.getEndTime());
        schedule.setSlotDurationMinutes(dto.getSlotDurationMinutes());
        schedule.setMaxPatientsPerSlot(dto.getMaxPatientsPerSlot());
        schedule.setActive(true);

        return DoctorScheduleDto.from(scheduleRepository.save(schedule));
    }

    @Override
    @Transactional
    @CacheEvict(value = CacheConfig.SCHEDULES_CACHE, allEntries = true)
    public void deleteSchedule(Long scheduleId, Long actorHospitalId, Long actorDoctorUserId, boolean isCommittee) {
        DoctorSchedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found with id: " + scheduleId));

        if (!schedule.getHospital().getId().equals(actorHospitalId)) {
            throw new ForbiddenOperationException("Cannot delete schedule from another hospital");
        }
        if (!isCommittee && !schedule.getDoctor().getUser().getId().equals(actorDoctorUserId)) {
            throw new ForbiddenOperationException("Doctors can only remove their own schedule blocks");
        }

        scheduleRepository.delete(schedule);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AvailableSlotDto> getAvailableSlots(Long doctorId, LocalDate date) {
        if (date.isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot query available slots for a past date");
        }
        List<DoctorSchedule> blocks = scheduleRepository
                .findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTimeAsc(doctorId, date.getDayOfWeek());

        Map<LocalTime, Integer> bookedMap = new HashMap<>();
        for (Object[] row : appointmentRepository.countActiveBookingsPerSlot(doctorId, date)) {
            bookedMap.put((LocalTime) row[0], ((Long) row[1]).intValue());
        }

        List<AvailableSlotDto> slots = new ArrayList<>();
        for (DoctorSchedule block : blocks) {
            LocalTime cursor = block.getStartTime();
            while (!cursor.plusMinutes(block.getSlotDurationMinutes()).isAfter(block.getEndTime())) {
                LocalTime slotEnd = cursor.plusMinutes(block.getSlotDurationMinutes());
                int booked = bookedMap.getOrDefault(cursor, 0);
                int capacity = block.getMaxPatientsPerSlot();
                slots.add(new AvailableSlotDto(
                        cursor,
                        slotEnd,
                        capacity,
                        booked,
                        booked < capacity
                ));
                cursor = slotEnd;
            }
        }
        return slots;
    }
}
