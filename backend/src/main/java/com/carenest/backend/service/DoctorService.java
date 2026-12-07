package com.carenest.backend.service;

import com.carenest.backend.dto.CreateDoctorRequestDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface DoctorService {

    PageResponseDto<DoctorDto> getActiveDoctorsByHospital(Long hospitalId, String specialization,
                                                          String search, Pageable pageable);

    List<String> getSpecializationsByHospital(Long hospitalId);

    DoctorDto getDoctorById(Long doctorId);

    DoctorDto getDoctorByUserId(Long userId);

    PageResponseDto<DoctorDto> getHospitalDoctorsForCommittee(Long hospitalId, Pageable pageable);

    DoctorDto createDoctor(Long hospitalId, CreateDoctorRequestDto request);

    DoctorDto updateDoctorActiveStatus(Long hospitalId, Long doctorId, boolean active);

    PageResponseDto<UserSummaryDto> getHospitalLabAssistants(Long hospitalId, Pageable pageable);

    UserSummaryDto createLabAssistant(Long hospitalId, CreateStaffRequestDto request);
}
