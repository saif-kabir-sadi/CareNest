package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.LabReport;
import com.carenest.backend.model.LabResultFlag;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.LabReportRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.security.UserPrincipal;
import com.carenest.backend.service.LabReportService;
import com.carenest.backend.service.NotificationService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
public class LabReportServiceImplement implements LabReportService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "image/png",
            "image/jpeg"
    );

    private final LabReportRepository labReportRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final NotificationService notificationService;
    private final Path uploadRoot;

    public LabReportServiceImplement(LabReportRepository labReportRepository,
                                       HospitalRepository hospitalRepository,
                                       UserRepository userRepository,
                                       AppointmentRepository appointmentRepository,
                                       NotificationService notificationService,
                                       @Value("${carenest.storage.lab-reports-dir:uploads/lab-reports}") String uploadDir) {
        this.labReportRepository = labReportRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.notificationService = notificationService;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    @Transactional
    public LabReportDto uploadLabReport(Long labAssistantUserId,
                                        Long hospitalId,
                                        Long patientId,
                                        Long appointmentId,
                                        String testName,
                                        String testCategory,
                                        String resultSummary,
                                        String referenceRange,
                                        LabResultFlag statusFlag,
                                        String remarks,
                                        MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Lab report file is required");
        }

        String contentType = file.getContentType() != null ? file.getContentType().toLowerCase() : "";
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("Only PDF, PNG, or JPEG lab report files are allowed");
        }

        if (testName == null || testName.isBlank()) {
            throw new BadRequestException("Test name is required");
        }

        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        User assistant = userRepository.findById(labAssistantUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Lab assistant not found"));
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        if (patient.getRole() != Role.PATIENT) {
            throw new BadRequestException("Target user must be a patient");
        }

        Appointment appointment = null;
        if (appointmentId != null) {
            appointment = appointmentRepository.findWithDetailsById(appointmentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
            if (!appointment.getHospital().getId().equals(hospitalId)
                    || !appointment.getPatient().getId().equals(patientId)) {
                throw new BadRequestException("Appointment does not match the patient and hospital");
            }
        }

        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() != null ? file.getOriginalFilename() : "report.pdf");
        String storedFileName = UUID.randomUUID() + "_" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
        Path hospitalDir = uploadRoot.resolve("hospital_" + hospitalId).normalize();

        try {
            Files.createDirectories(hospitalDir);
            Path target = hospitalDir.resolve(storedFileName).normalize();
            if (!target.startsWith(uploadRoot)) {
                throw new BadRequestException("Invalid file path");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            LabReport report = new LabReport();
            report.setHospital(hospital);
            report.setPatient(patient);
            report.setAppointment(appointment);
            report.setUploadedBy(assistant);
            report.setTestName(testName.trim());
            report.setTestCategory(testCategory);
            report.setResultSummary(resultSummary);
            report.setReferenceRange(referenceRange);
            report.setStatusFlag(statusFlag != null ? statusFlag : LabResultFlag.NORMAL);
            report.setRemarks(remarks);
            report.setFileName(originalName);
            report.setFilePath(uploadRoot.relativize(target).toString());
            report.setContentType(contentType);
            report.setFileSizeBytes(file.getSize());

            LabReport saved = labReportRepository.save(report);

            notificationService.notifyUser(
                    patient,
                    "Lab Report Ready",
                    hospital.getName() + " uploaded your " + report.getTestName() + " report. Download it from your dashboard.",
                    "LAB_REPORT_READY",
                    saved.getId()
            );

            return LabReportDto.from(saved);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store lab report file", ex);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<LabReportDto> getHospitalLabReports(Long hospitalId, Pageable pageable) {
        Page<LabReportDto> page = labReportRepository
                .findByHospitalIdOrderByUploadedAtDesc(hospitalId, pageable)
                .map(LabReportDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<LabReportDto> getPatientLabReports(Long patientId, Pageable pageable) {
        Page<LabReportDto> page = labReportRepository
                .findByPatientIdOrderByUploadedAtDesc(patientId, pageable)
                .map(LabReportDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public LabReportDownload downloadLabReport(Long reportId, UserPrincipal viewer) {
        LabReport report = labReportRepository.findWithDetailsById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Lab report not found"));

        boolean isPatientOwner = viewer.getRole() == Role.PATIENT && report.getPatient().getId().equals(viewer.getId());
        boolean isHospitalStaff = (viewer.getRole() == Role.LAB_ASSISTANT
                || viewer.getRole() == Role.DOCTOR
                || viewer.getRole() == Role.HOSPITAL_COMMITTEE)
                && report.getHospital().getId().equals(viewer.getHospitalId());

        if (!isPatientOwner && !isHospitalStaff) {
            throw new ForbiddenOperationException("Not authorized to download this lab report");
        }

        Path resolved = uploadRoot.resolve(report.getFilePath()).normalize();
        if (!resolved.startsWith(uploadRoot) || !Files.exists(resolved)) {
            throw new ResourceNotFoundException("Lab report file not found on storage");
        }

        try {
            Resource resource = new UrlResource(resolved.toUri());
            return new LabReportDownload(resource, report.getFileName(), report.getContentType());
        } catch (MalformedURLException ex) {
            throw new IllegalStateException("Invalid file URI", ex);
        }
    }
}
