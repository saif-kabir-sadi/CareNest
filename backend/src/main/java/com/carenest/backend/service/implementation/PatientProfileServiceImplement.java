package com.carenest.backend.service.implementation;

import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.PatientProfileDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.PatientProfile;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.PatientProfileRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.service.PatientProfileService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientProfileServiceImplement implements PatientProfileService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;

    public PatientProfileServiceImplement(UserRepository userRepository,
                                          PatientProfileRepository patientProfileRepository) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PatientProfileDto getMyProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        PatientProfile profile = patientProfileRepository.findByUserId(userId).orElse(null);
        return PatientProfileDto.from(user, profile);
    }

    @Override
    @Transactional
    public PatientProfileDto updateMyProfile(Long userId, PatientProfileDto request) {
        User user = userRepository.findLockedById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName().trim());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim());
        }
        userRepository.save(user);

        PatientProfile profile = patientProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    PatientProfile created = new PatientProfile();
                    created.setUser(user);
                    return created;
                });

        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setGender(request.getGender());
        profile.setBloodGroup(request.getBloodGroup());
        profile.setAllergies(request.getAllergies());
        profile.setChronicConditions(request.getChronicConditions());
        profile.setEmergencyContactName(request.getEmergencyContactName());
        profile.setEmergencyContactPhone(request.getEmergencyContactPhone());
        profile.setAddress(request.getAddress());

        PatientProfile saved = patientProfileRepository.save(profile);
        return PatientProfileDto.from(user, saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<UserSummaryDto> searchHospitalPatients(Long hospitalId, String search, boolean includeWalkIns, Pageable pageable) {
        String safeSearch = search == null ? "" : search.trim();
        Page<UserSummaryDto> page = userRepository.searchHospitalPatients(hospitalId, safeSearch, includeWalkIns, java.time.Instant.now(), pageable)
                .map(UserSummaryDto::from);
        return PageResponseDto.from(page);
    }
}
