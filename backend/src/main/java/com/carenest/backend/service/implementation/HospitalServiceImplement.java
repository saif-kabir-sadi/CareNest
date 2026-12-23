package com.carenest.backend.service.implementation;

import com.carenest.backend.config.CacheConfig;
import com.carenest.backend.dto.CommitteeOverviewDto;
import com.carenest.backend.dto.CreateStaffRequestDto;
import com.carenest.backend.dto.HospitalDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.dto.UserSummaryDto;
import com.carenest.backend.exception.BadRequestException;
import com.carenest.backend.exception.ResourceNotFoundException;
import com.carenest.backend.model.AppointmentStatus;
import com.carenest.backend.model.Hospital;
import com.carenest.backend.model.Role;
import com.carenest.backend.model.User;
import com.carenest.backend.repository.AppointmentRepository;
import com.carenest.backend.repository.DoctorProfileRepository;
import com.carenest.backend.repository.DoctorScheduleRepository;
import com.carenest.backend.repository.HospitalRepository;
import com.carenest.backend.repository.LabReportRepository;
import com.carenest.backend.repository.UserRepository;
import com.carenest.backend.service.HospitalService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class HospitalServiceImplement implements HospitalService {

    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorScheduleRepository doctorScheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final LabReportRepository labReportRepository;
    private final PasswordEncoder passwordEncoder;

    public HospitalServiceImplement(HospitalRepository hospitalRepository,
                                    UserRepository userRepository,
                                    DoctorProfileRepository doctorProfileRepository,
                                    DoctorScheduleRepository doctorScheduleRepository,
                                    AppointmentRepository appointmentRepository,
                                    LabReportRepository labReportRepository,
                                    PasswordEncoder passwordEncoder) {
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorScheduleRepository = doctorScheduleRepository;
        this.appointmentRepository = appointmentRepository;
        this.labReportRepository = labReportRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = CacheConfig.HOSPITALS_CACHE,
            key = "(#city ?: '') + ':' + (#search ?: '') + ':' + #pageable.pageNumber + ':' + #pageable.pageSize")
    public PageResponseDto<HospitalDto> getActiveHospitals(String city, String search, Pageable pageable) {
        String safeCity = city == null ? "" : city.trim();
        String safeSearch = search == null ? "" : search.trim();
        Page<HospitalDto> page = hospitalRepository.searchActiveHospitals(safeCity, safeSearch, pageable)
                .map(HospitalDto::from);
        return PageResponseDto.from(page);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponseDto<HospitalDto> getHospitals(Pageable pageable) {
        return PageResponseDto.from(hospitalRepository.findAll(pageable).map(HospitalDto::from));
    }

    @Override
    @Transactional
    @CacheEvict(value = {CacheConfig.HOSPITALS_CACHE, CacheConfig.HOSPITAL_DETAIL_CACHE}, allEntries = true)
    public HospitalDto setHospitalActive(Long hospitalId, boolean active) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));
        hospital.setActive(active);
        return HospitalDto.from(hospital);
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = CacheConfig.HOSPITAL_DETAIL_CACHE, key = "#hospitalId")
    public HospitalDto getHospitalById(Long hospitalId) {
        Hospital hospital = hospitalRepository.findById(hospitalId).filter(Hospital::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));
        return HospitalDto.from(hospital);
    }

    @Override
    @Transactional
    @CacheEvict(value = {CacheConfig.HOSPITALS_CACHE, CacheConfig.HOSPITAL_DETAIL_CACHE}, allEntries = true)
    public HospitalDto createHospital(HospitalDto dto) {
        String code = dto.getCode().trim().toUpperCase();
        if (hospitalRepository.existsByCodeIgnoreCase(code)) {
            throw new BadRequestException("Hospital code already exists: " + code);
        }

        Hospital hospital = new Hospital();
        applyHospitalFields(hospital, dto, code);
        Hospital saved = hospitalRepository.save(hospital);
        return HospitalDto.from(saved);
    }

    @Override
    @Transactional
    @CacheEvict(value = {CacheConfig.HOSPITALS_CACHE, CacheConfig.HOSPITAL_DETAIL_CACHE}, allEntries = true)
    public HospitalDto updateHospital(Long hospitalId, HospitalDto dto) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));
        String code = dto.getCode().trim().toUpperCase();
        if (!hospital.getCode().equalsIgnoreCase(code) && hospitalRepository.existsByCodeIgnoreCase(code)) {
            throw new BadRequestException("Hospital code already exists: " + code);
        }
        applyHospitalFields(hospital, dto, code);
        hospital.setActive(dto.isActive());
        return HospitalDto.from(hospitalRepository.save(hospital));
    }

    @Override
    @Transactional
    public UserSummaryDto createCommitteeMember(Long hospitalId, CreateStaffRequestDto request) {
        Hospital hospital = hospitalRepository.findById(hospitalId).filter(Hospital::isActive)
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
        user.setRole(Role.HOSPITAL_COMMITTEE);
        user.setHospital(hospital);
        user.setActive(true);

        return UserSummaryDto.from(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public CommitteeOverviewDto getCommitteeOverview(Long hospitalId) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with id: " + hospitalId));
        long activeDoctors = doctorProfileRepository.countByHospitalIdAndActiveTrue(hospitalId);
        long activeLabAssistants = userRepository.countByHospitalIdAndRoleAndActiveTrue(hospitalId, Role.LAB_ASSISTANT);
        long activeScheduleBlocks = doctorScheduleRepository.countByHospitalIdAndActiveTrue(hospitalId);
        long todayAppointments = appointmentRepository.countByHospitalIdAndAppointmentDate(hospitalId, LocalDate.now());
        long pendingAppointments = appointmentRepository.countByHospitalIdAndStatus(hospitalId, AppointmentStatus.PENDING);
        long totalLabReports = labReportRepository.countByHospitalId(hospitalId);

        return new CommitteeOverviewDto(
                hospital.getId(),
                hospital.getName(),
                activeDoctors,
                activeLabAssistants,
                activeScheduleBlocks,
                todayAppointments,
                pendingAppointments,
                totalLabReports
        );
    }

    private void applyHospitalFields(Hospital hospital, HospitalDto dto, String code) {
        hospital.setName(dto.getName().trim());
        hospital.setCode(code);
        hospital.setAddress(dto.getAddress().trim());
        hospital.setCity(dto.getCity().trim());
        hospital.setPhone(dto.getPhone().trim());
        hospital.setEmail(dto.getEmail());
        hospital.setDescription(dto.getDescription());
        hospital.setEmergencyAvailable(dto.isEmergencyAvailable());
    }
}
