package com.carenest.backend.service.implementation;

import com.carenest.backend.config.CacheConfig;
import com.carenest.backend.dto.CreateDoctorRequestDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ForbiddenOperationException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.DoctorProfile;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.service.DoctorService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorServiceImplement implements DoctorService {

    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorServiceImplement(DoctorProfileRepository doctorProfileRepository,
                                  HospitalRepository hospitalRepository,
                                  UserRepository userRepository,
                                  PasswordEncoder passwordEncoder) {
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = CacheConfig.DOCTORS_CACHE,
            key = "#hospitalId + ':' + (#specialization ?: '') + ':' + (#search ?: '') + ':' + #pageable.pageNumber + ':' + #pageable.pageSize")
    public PageResponseDto<DoctorDto> getActiveDoctorsByHospital(Long hospitalId, String specialization,
                                                                 String search, Pageable pageable) {
        String safeSpec = specialization == null ? "" : specialization.trim();
        String safeSearch = search == null ? "" : search.trim();
        Page<DoctorDto> page = doctorProfileRepository
                .searchActiveDoctorsByHospital(hospitalId, safeSpec, safeSearch, pageable)
                .map(DoctorDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = CacheConfig.DOCTORS_CACHE, key = "'specs:' + #hospitalId")
    public List<String> getSpecializationsByHospital(Long hospitalId) {
        return doctorProfileRepository.findDistinctSpecializationsByHospital(hospitalId);
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorDto getDoctorById(Long doctorId) {
        DoctorProfile doctor = doctorProfileRepository.findWithDetailsById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));
        return DoctorDto.from(doctor);
    }

    @Override
    @Transactional(readOnly = true)
    public DoctorDto getDoctorByUserId(Long userId) {
        DoctorProfile doctor = doctorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found for user"));
        return DoctorDto.from(doctor);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<DoctorDto> getHospitalDoctorsForCommittee(Long hospitalId, Pageable pageable) {
        Page<DoctorDto> page = doctorProfileRepository.findByHospitalId(hospitalId, pageable)
                .map(DoctorDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional
    @CacheEvict(value = CacheConfig.DOCTORS_CACHE, allEntries = true)
    public DoctorDto createDoctor(Long hospitalId, CreateDoctorRequestDto request) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Email already registered: " + email);
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(Role.DOCTOR);
        user.setHospital(hospital);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        DoctorProfile profile = new DoctorProfile();
        profile.setUser(savedUser);
        profile.setHospital(hospital);
        profile.setSpecialization(request.getSpecialization().trim());
        profile.setQualification(request.getQualification());
        profile.setLicenseNumber(request.getLicenseNumber());
        profile.setExperienceYears(request.getExperienceYears());
        profile.setConsultationFee(request.getConsultationFee());
        profile.setChamberRoom(request.getChamberRoom());
        profile.setBio(request.getBio());
        profile.setActive(true);

        return DoctorDto.from(doctorProfileRepository.save(profile));
    }

    @Override
    @Transactional
    @CacheEvict(value = CacheConfig.DOCTORS_CACHE, allEntries = true)
    public DoctorDto updateDoctorActiveStatus(Long hospitalId, Long doctorId, boolean active) {
        DoctorProfile doctor = doctorProfileRepository.findWithDetailsById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + doctorId));
        if (!doctor.getHospital().getId().equals(hospitalId)) {
            throw new ForbiddenOperationException("Cannot manage a doctor from another hospital");
        }
        doctor.setActive(active);
        doctor.getUser().setActive(active);
        return DoctorDto.from(doctorProfileRepository.save(doctor));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<UserSummaryDto> getHospitalLabAssistants(Long hospitalId, Pageable pageable) {
        Page<UserSummaryDto> page = userRepository.findByHospitalIdAndRole(hospitalId, Role.LAB_ASSISTANT, pageable)
                .map(UserSummaryDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional
    public UserSummaryDto createLabAssistant(Long hospitalId, CreateStaffRequestDto request) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));

        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("Email already registered: " + email);
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(Role.LAB_ASSISTANT);
        user.setHospital(hospital);
        user.setActive(true);

        return UserSummaryDto.from(userRepository.save(user));
    }
}
