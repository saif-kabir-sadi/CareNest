package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.AppointmentDto;
import com.carenest.backend.dto.CreatePrescriptionRequestDto;
import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.MedicationItemDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientClinicalSummaryDto;
import com.carenest.backend.dto.PatientProfileDto;
import com.carenest.backend.dto.PrescriptionDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.PatientProfile;
import com.carenest.backend.model.Prescription;
import com.carenest.backend.model.Role;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.LabReportRepository;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.PrescriptionRepository;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.NotificationService;
import com.carenest.backend.service.PrescriptionService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

@Service
public class PrescriptionServiceImplement implements PrescriptionService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PrescriptionServiceImplement.class);


    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final LabReportRepository labReportRepository;
    private final NotificationService notificationService;
    private final PrescriptionPdfGenerator pdfGenerator;
    private final ObjectMapper objectMapper;

    public PrescriptionServiceImplement(PrescriptionRepository prescriptionRepository,
                                          AppointmentRepository appointmentRepository,
                                          DoctorProfileRepository doctorProfileRepository,
                                          PatientProfileRepository patientProfileRepository,
                                          LabReportRepository labReportRepository,
                                          NotificationService notificationService,
                                          PrescriptionPdfGenerator pdfGenerator,
                                          ObjectMapper objectMapper) {
        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.labReportRepository = labReportRepository;
        this.notificationService = notificationService;
        this.pdfGenerator = pdfGenerator;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public PrescriptionDto createPrescription(Long doctorUserId, Long appointmentId,
                                              CreatePrescriptionRequestDto request) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new ForbiddenOperationException("Cannot prescribe for another doctor's appointment");
        }
        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Cannot issue a prescription for a cancelled appointment");
        }
        if (prescriptionRepository.existsByAppointmentId(appointmentId)) {
            throw new BadRequestException("A prescription already exists for this appointment");
        }

        Prescription rx = new Prescription();
        rx.setAppointment(appointment);
        rx.setHospital(appointment.getHospital());
        rx.setDoctor(doctor);
        rx.setPatient(appointment.getPatient());
        rx.setDiagnosis(request.getDiagnosis().trim());
        rx.setClinicalNotes(request.getClinicalNotes());
        rx.setMedicationsJson(serializeMedications(request.getMedications()));
        rx.setLifestyleGuidelines(request.getLifestyleGuidelines());
        rx.setDietaryAdvice(request.getDietaryAdvice());
        rx.setPrecautions(request.getPrecautions());
        rx.setRecommendedTests(request.getRecommendedTests());
        rx.setFollowUpDate(request.getFollowUpDate());

        Prescription saved = prescriptionRepository.save(rx);

        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointmentRepository.save(appointment);
        }

        notificationService.notifyUser(
                appointment.getPatient(),
                "New Prescription Available",
                "Dr. " + doctor.getUser().getFullName() + " shared your digital prescription and care guidelines.",
                "PRESCRIPTION_SHARED",
                saved.getId()
        );

        return toDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PatientClinicalSummaryDto getPatientClinicalSummary(Long doctorUserId, Long appointmentId) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        Appointment appointment = appointmentRepository.findWithDetailsById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())
                || appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ForbiddenOperationException("Cannot view patient details for this appointment");
        }

        Long patientId = appointment.getPatient().getId();
        PatientProfile profile = patientProfileRepository.findByUserId(patientId).orElse(null);

        List<PrescriptionDto> pastRx = prescriptionRepository
                .findByPatientIdAndHospitalIdOrderByCreatedAtDesc(patientId, doctor.getHospital().getId(), PageRequest.of(0, 10))
                .getContent()
                .stream()
                .map(this::toDto)
                .toList();

        List<LabReportDto> reports = labReportRepository
                .findByPatientIdAndHospitalIdOrderByUploadedAtDesc(patientId, doctor.getHospital().getId(), PageRequest.of(0, 15))
                .getContent()
                .stream()
                .map(LabReportDto::from)
                .toList();

        LOGGER.info("security_event=clinical_summary_read actorId={} hospitalId={} appointmentId={}",
                doctorUserId, doctor.getHospital().getId(), appointmentId);
        boolean hasRx = prescriptionRepository.existsByAppointmentId(appointmentId);
        return new PatientClinicalSummaryDto(
                AppointmentDto.from(appointment, hasRx),
                PatientProfileDto.from(appointment.getPatient(), profile),
                pastRx,
                reports
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<PrescriptionDto> getPatientPrescriptions(Long patientUserId, Pageable pageable) {
        Page<PrescriptionDto> page = prescriptionRepository
                .findByPatientIdOrderByCreatedAtDesc(patientUserId, pageable)
                .map(this::toDto);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<PrescriptionDto> getDoctorPrescriptions(Long doctorUserId, Pageable pageable) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        Page<PrescriptionDto> page = prescriptionRepository
                .findByDoctorIdOrderByCreatedAtDesc(doctor.getId(), pageable)
                .map(this::toDto);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PrescriptionDto getPrescriptionById(Long prescriptionId, UserPrincipal viewer) {
        Prescription rx = loadAndAuthorize(prescriptionId, viewer);
        return toDto(rx);
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] generatePrescriptionPdf(Long prescriptionId, UserPrincipal viewer) {
        Prescription rx = loadAndAuthorize(prescriptionId, viewer);
        byte[] pdf = pdfGenerator.generate(toDto(rx));
        LOGGER.info("security_event=prescription_pdf_read actorId={} hospitalId={} recordId={}",
                viewer.getId(), rx.getHospital().getId(), prescriptionId);
        return pdf;
    }

    private Prescription loadAndAuthorize(Long prescriptionId, UserPrincipal viewer) {
        Prescription rx = prescriptionRepository.findWithDetailsById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));

        boolean isPatientOwner = viewer.getRole() == Role.PATIENT && rx.getPatient().getId().equals(viewer.getId());
        Long hospitalId = rx.getHospital().getId();
        boolean isTreatingDoctor = viewer.getRole() == Role.DOCTOR && hospitalId.equals(viewer.getHospitalId())
                && (rx.getDoctor().getUser().getId().equals(viewer.getId())
                    || appointmentRepository.existsByHospitalIdAndDoctorUserIdAndPatientIdAndStatusNot(
                            hospitalId, viewer.getId(), rx.getPatient().getId(), AppointmentStatus.CANCELLED));

        if (!isPatientOwner && !isTreatingDoctor) {
            throw new ForbiddenOperationException("Not authorized to view this prescription");
        }
        return rx;
    }

    private String serializeMedications(List<MedicationItemDto> medications) {
        try {
            return objectMapper.writeValueAsString(medications);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid medications format");
        }
    }

    private List<MedicationItemDto> deserializeMedications(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {
            });
        } catch (JsonProcessingException e) {
            return Collections.emptyList();
        }
    }

    private PrescriptionDto toDto(Prescription rx) {
        return PrescriptionDto.from(rx, deserializeMedications(rx.getMedicationsJson()));
    }
}
