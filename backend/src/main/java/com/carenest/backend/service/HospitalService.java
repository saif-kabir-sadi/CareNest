package com.carenest.backend.service;

import com.carenest.backend.dto.CommitteeOverviewDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.HospitalDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import org.springframework.data.domain.Pageable;

public interface HospitalService {

    PageResponseDto<HospitalDto> getActiveHospitals(String city, String search, Pageable pageable);

    PageResponseDto<HospitalDto> getHospitals(Pageable pageable);

    HospitalDto setHospitalActive(Long hospitalId, boolean active);

    HospitalDto getHospitalById(Long hospitalId);

    HospitalDto createHospital(HospitalDto hospitalDto);

    HospitalDto updateHospital(Long hospitalId, HospitalDto hospitalDto);

    UserSummaryDto createCommitteeMember(Long hospitalId, CreateStaffRequestDto request);

    CommitteeOverviewDto getCommitteeOverview(Long hospitalId);
}
