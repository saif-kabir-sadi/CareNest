package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;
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
import com.carenest.backend.service.PatientLabAccessService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class LabReportServiceImplement implements LabReportService {

    private static final Logger LOGGER = LoggerFactory.getLogger(LabReportServiceImplement.class);

    private final LabReportRepository labReportRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final NotificationService notificationService;
    private final Path uploadRoot;
    private final ReportFileInspection inspection;
    private final PatientLabAccessService labAccess;

    public LabReportServiceImplement(LabReportRepository labReportRepository,
                                       HospitalRepository hospitalRepository,
                                       UserRepository userRepository,
                                       AppointmentRepository appointmentRepository,
                                       NotificationService notificationService,
                                       ReportFileInspection inspection,
                                       PatientLabAccessService labAccess,
                                       @Value("${carenest.storage.lab-reports-dir:uploads/lab-reports}") String uploadDir) {
        this.labReportRepository = labReportRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.notificationService = notificationService;
        this.inspection = inspection;
        this.labAccess = labAccess;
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

        if (testName == null || testName.isBlank()) {
            throw new BadRequestException("Test name is required");
        }

        Hospital hospital = hospitalRepository.findById(hospitalId).filter(Hospital::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        User assistant = userRepository.findById(labAssistantUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Lab assistant not found"));
        labAccess.requireEligible(patientId, hospitalId, appointmentId == null);
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        if (patient.getRole() != Role.PATIENT || !patient.isActive()) {
            throw new BadRequestException("Target user must be a patient");
        }

        Appointment appointment = null;
        if (appointmentId != null) {
            appointment = appointmentRepository.findWithDetailsById(appointmentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
            if (!appointment.getHospital().getId().equals(hospitalId)
                    || !appointment.getPatient().getId().equals(patientId)
                    || appointment.getStatus() == AppointmentStatus.CANCELLED) {
                throw new BadRequestException("Appointment does not match the patient and hospital");
            }
        }

        String originalName = safeFilename(file.getOriginalFilename());
        String storedFileName = UUID.randomUUID().toString();
        Path hospitalDir = uploadRoot.resolve("hospital_" + hospitalId);

        try {
            Files.createDirectories(hospitalDir);
            Path realRoot = uploadRoot.toRealPath();
            Path directory = hospitalDir.toRealPath();
            if (!directory.startsWith(realRoot)) {
                throw new IllegalStateException("Invalid report directory");
            }

            Path staged = Files.createTempFile(directory, ".pending-", ".report");
            Path target = directory.resolve(storedFileName);
            String contentType;
            try {
                try (var input = file.getInputStream()) {
                    Files.copy(input, staged, StandardCopyOption.REPLACE_EXISTING);
                }
                contentType = inspection.inspect(staged);
                // Serialize the final eligibility check with the patient's access grant or revocation.
                labAccess.lockActivePatient(patientId);
                labAccess.requireEligible(patientId, hospitalId, appointmentId == null);
                Files.move(staged, target, StandardCopyOption.ATOMIC_MOVE);
            } finally {
                removeFile(staged);
            }

            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int status) {
                    if (status != STATUS_COMMITTED) {
                        removeFile(target);
                    }
                }
            });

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
            report.setFilePath(uploadRoot.relativize(hospitalDir.resolve(storedFileName)).toString());
            report.setContentType(contentType);
            report.setFileSizeBytes(Files.size(target));

            LabReport saved = labReportRepository.save(report);

            notificationService.notifyUser(
                    patient,
                    "Lab Report Ready",
                    hospital.getName() + " uploaded a report. Download it from your dashboard.",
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
        Long hospitalId = report.getHospital().getId();
        boolean isHospitalLabAssistant = viewer.getRole() == Role.LAB_ASSISTANT
                && hospitalId.equals(viewer.getHospitalId());
        boolean isTreatingDoctor = viewer.getRole() == Role.DOCTOR && hospitalId.equals(viewer.getHospitalId())
                && appointmentRepository.existsByHospitalIdAndDoctorUserIdAndPatientIdAndStatusNot(
                        hospitalId, viewer.getId(), report.getPatient().getId(), AppointmentStatus.CANCELLED);

        if (!isPatientOwner && !isHospitalLabAssistant && !isTreatingDoctor) {
            throw new ForbiddenOperationException("Not authorized to download this lab report");
        }

        Path resolved = uploadRoot.resolve(report.getFilePath()).normalize();
        if (!resolved.startsWith(uploadRoot) || !Files.exists(resolved)) {
            throw new ResourceNotFoundException("Lab report file not found on storage");
        }

        try {
            Path realFile = resolved.toRealPath();
            if (!realFile.startsWith(uploadRoot.toRealPath()) || !Files.isRegularFile(realFile)) {
                throw new ResourceNotFoundException("Lab report file not found on storage");
            }
            Resource resource = new UrlResource(realFile.toUri());
            LOGGER.info("security_event=lab_report_download actorId={} hospitalId={} recordId={}",
                    viewer.getId(), hospitalId, reportId);
            return new LabReportDownload(resource, report.getFileName(), report.getContentType());
        } catch (IOException ex) {
            throw new ResourceNotFoundException("Lab report file not found on storage");
        }
    }

    private String safeFilename(String supplied) {
        if (supplied == null) {
            return "report";
        }
        String filename = StringUtils.getFilename(StringUtils.cleanPath(supplied));
        if (filename == null || filename.isBlank()) {
            return "report";
        }
        String safe = filename.replaceAll("[\\p{Cntrl}]", "_").strip();
        return safe.substring(0, Math.min(safe.length(), 255));
    }

    private void removeFile(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException ex) {
            LOGGER.error("Unable to clean up a report file after a failed upload");
        }
    }
}
