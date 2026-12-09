package com.carenest.backend.service;

import com.carenest.backend.dto.LabReportDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.model.LabResultFlag;
import com.carenest.backend.security.UserPrincipal;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

public interface LabReportService {

    record LabReportDownload(Resource resource, String fileName, String contentType) {
    }

    LabReportDto uploadLabReport(Long labAssistantUserId,
                                 Long hospitalId,
                                 Long patientId,
                                 Long appointmentId,
                                 String testName,
                                 String testCategory,
                                 String resultSummary,
                                 String referenceRange,
                                 LabResultFlag statusFlag,
                                 String remarks,
                                 MultipartFile file);

    PageResponseDto<LabReportDto> getHospitalLabReports(Long hospitalId, Pageable pageable);

    PageResponseDto<LabReportDto> getPatientLabReports(Long patientId, Pageable pageable);

    LabReportDownload downloadLabReport(Long reportId, UserPrincipal viewer);
}
