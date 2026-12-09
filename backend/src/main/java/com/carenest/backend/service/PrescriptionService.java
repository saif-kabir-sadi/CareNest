package com.carenest.backend.service;

import com.carenest.backend.dto.CreatePrescriptionRequestDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientClinicalSummaryDto;
import com.carenest.backend.dto.PrescriptionDto;
import com.carenest.backend.security.UserPrincipal;
import org.springframework.data.domain.Pageable;

public interface PrescriptionService {

    PrescriptionDto createPrescription(Long doctorUserId, Long appointmentId, CreatePrescriptionRequestDto request);

    PatientClinicalSummaryDto getPatientClinicalSummary(Long doctorUserId, Long appointmentId);

    PageResponseDto<PrescriptionDto> getPatientPrescriptions(Long patientUserId, Pageable pageable);

    PageResponseDto<PrescriptionDto> getDoctorPrescriptions(Long doctorUserId, Pageable pageable);

    PrescriptionDto getPrescriptionById(Long prescriptionId, UserPrincipal viewer);

    byte[] generatePrescriptionPdf(Long prescriptionId, UserPrincipal viewer);
}
