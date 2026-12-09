package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CreateAppointmentRequestDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.DoctorSchedule;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.DoctorScheduleRepository;
import com.carenest.backend.repository.PrescriptionRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.service.AppointmentService;
import com.carenest.backend.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentServiceImplement implements AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final UserRepository userRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final NotificationService notificationService;

    public AppointmentServiceImplement(AppointmentRepository appointmentRepository,
                                        DoctorProfileRepository doctorProfileRepository,
                                        DoctorScheduleRepository doctorScheduleRepository,
                                        UserRepository userRepository,
                                        PrescriptionRepository prescriptionRepository,
                                        NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorScheduleRepository = doctorScheduleRepository;
        this.userRepository = userRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public AppointmentDto bookAppointment(Long patientUserId, CreateAppointmentRequestDto request) {
        LocalDate date = request.getAppointmentDate();
        if (date.isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot book an appointment in the past");
        }

        User patient = userRepository.findById(patientUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        if (patient.getRole() != Role.PATIENT) {
            throw new ForbiddenOperationException("Only patients can book appointments");
        }

        DoctorProfile doctor = doctorProfileRepository.findWithDetailsById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        if (!doctor.isActive() || !doctor.getHospital().isActive()) {
            throw new BadRequestException("Doctor or hospital is currently inactive");
        }

        List<DoctorSchedule> blocks = doctorScheduleRepository
                .findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTimeAsc(doctor.getId(), date.getDayOfWeek());

        DoctorSchedule matchingBlock = findMatchingScheduleBlock(blocks, request.getStartTime());
        if (matchingBlock == null) {
            throw new BadRequestException("Selected time does not match doctor's active schedule on " + date.getDayOfWeek());
        }

        LocalTime slotStart = request.getStartTime();
        LocalTime slotEnd = slotStart.plusMinutes(matchingBlock.getSlotDurationMinutes());

        boolean alreadyBooked = appointmentRepository
                .existsByDoctorIdAndPatientIdAndAppointmentDateAndStartTimeAndStatusNot(
                        doctor.getId(), patientUserId, date, slotStart, AppointmentStatus.CANCELLED);
        if (alreadyBooked) {
            throw new BadRequestException("You already have an appointment booked for this slot");
        }

        long activeCount = appointmentRepository.countActiveBookingsForSlot(doctor.getId(), date, slotStart);
        if (activeCount >= matchingBlock.getMaxPatientsPerSlot()) {
            throw new BadRequestException("Selected time slot is already full");
        }

        int nextToken = appointmentRepository.findMaxTokenNumber(doctor.getId(), date) + 1;

        Appointment appointment = new Appointment();
        appointment.setHospital(doctor.getHospital());
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(date);
        appointment.setStartTime(slotStart);
        appointment.setEndTime(slotEnd);
        appointment.setTokenNumber(nextToken);
        appointment.setStatus(AppointmentStatus.PENDING);
        appointment.setSymptoms(request.getSymptoms());

        Appointment saved = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                doctor.getUser(),
                "New Appointment Booked",
                patient.getFullName() + " booked Token #" + nextToken + " on " + date + " at " + slotStart,
                "APPOINTMENT_BOOKED",
                saved.getId()
        );

        return AppointmentDto.from(saved, false);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<AppointmentDto> getPatientAppointments(Long patientUserId, Pageable pageable) {
        Page<AppointmentDto> page = appointmentRepository
                .findByPatientIdOrderByAppointmentDateDescStartTimeDesc(patientUserId, pageable)
                .map(this::toDto);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional
    public AppointmentDto cancelPatientAppointment(Long patientUserId, Long appointmentId) {
        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getId().equals(patientUserId)) {
            throw new ForbiddenOperationException("Cannot cancel another patient's appointment");
        }
        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot cancel an appointment that is already " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        Appointment saved = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                appointment.getDoctor().getUser(),
                "Appointment Cancelled",
                appointment.getPatient().getFullName() + " cancelled Token #" + appointment.getTokenNumber()
                        + " on " + appointment.getAppointmentDate(),
                "APPOINTMENT_CANCELLED",
                saved.getId()
        );

        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<AppointmentDto> getDoctorAppointments(Long doctorUserId, LocalDate date,
                                                                 AppointmentStatus status, Pageable pageable) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        Page<AppointmentDto> page = appointmentRepository
                .findDoctorAppointments(doctor.getId(), date, status, pageable)
                .map(this::toDto);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional
    public AppointmentDto updateStatusByDoctor(Long doctorUserId, Long appointmentId, AppointmentStatus status) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new ForbiddenOperationException("Cannot update another doctor's appointment");
        }

        appointment.setStatus(status);
        Appointment saved = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                appointment.getPatient(),
                "Appointment Status Updated",
                "Your appointment with Dr. " + doctor.getUser().getFullName() + " is now " + status,
                "APPOINTMENT_STATUS",
                saved.getId()
        );

        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<AppointmentDto> getHospitalAppointments(Long hospitalId, LocalDate date,
                                                                   AppointmentStatus status, Pageable pageable) {
        Page<AppointmentDto> page = appointmentRepository
                .findHospitalAppointments(hospitalId, date, status, pageable)
                .map(this::toDto);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional
    public AppointmentDto updateStatusByCommittee(Long hospitalId, Long appointmentId,
                                                  AppointmentStatus status, String committeeNotes) {
        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getHospital().getId().equals(hospitalId)) {
            throw new ForbiddenOperationException("Cannot manage an appointment from another hospital");
        }

        appointment.setStatus(status);
        if (committeeNotes != null) {
            appointment.setCommitteeNotes(committeeNotes);
        }
        Appointment saved = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                appointment.getPatient(),
                "Appointment " + status,
                appointment.getHospital().getName() + " updated your appointment on "
                        + appointment.getAppointmentDate() + " to " + status,
                "APPOINTMENT_STATUS",
                saved.getId()
        );

        return toDto(saved);
    }

    private DoctorSchedule findMatchingScheduleBlock(List<DoctorSchedule> blocks, LocalTime requestedStart) {
        for (DoctorSchedule block : blocks) {
            LocalTime cursor = block.getStartTime();
            while (!cursor.plusMinutes(block.getSlotDurationMinutes()).isAfter(block.getEndTime())) {
                if (cursor.equals(requestedStart)) {
                    return block;
                }
                cursor = cursor.plusMinutes(block.getSlotDurationMinutes());
            }
        }
        return null;
    }

    private AppointmentDto toDto(Appointment appointment) {
        boolean hasPrescription = prescriptionRepository.existsByAppointmentId(appointment.getId());
        return AppointmentDto.from(appointment, hasPrescription);
    }
}
