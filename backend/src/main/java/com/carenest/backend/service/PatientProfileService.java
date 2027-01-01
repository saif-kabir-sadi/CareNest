package com.carenest.backend.service;

import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientProfileDto;
import com.carenest.backend.dto.UserSummaryDto;
import org.springframework.data.domain.Pageable;

public interface PatientProfileService {

    PatientProfileDto getMyProfile(Long userId);

    PatientProfileDto updateMyProfile(Long userId, PatientProfileDto request);

    PageResponseDto<UserSummaryDto> searchHospitalPatients(Long hospitalId, String search, boolean includeWalkIns, Pageable pageable);
}
