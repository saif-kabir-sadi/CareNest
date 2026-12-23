package com.carenest.backend.controller;

import com.carenest.backend.dto.AvailableSlotDto;
import com.carenest.backend.dto.DoctorDto;
import com.carenest.backend.dto.DoctorScheduleDto;
import com.carenest.backend.dto.HospitalDto;
import com.carenest.backend.dto.PageResponseDto;
import com.carenest.backend.service.DoctorScheduleService;
import com.carenest.backend.service.DoctorService;
import com.carenest.backend.service.HospitalService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
public class PublicCatalogController {

    private final HospitalService hospitalService;
    private final DoctorService doctorService;
    private final DoctorScheduleService doctorScheduleService;

    public PublicCatalogController(HospitalService hospitalService,
                                   DoctorService doctorService,
                                   DoctorScheduleService doctorScheduleService) {
        this.hospitalService = hospitalService;
        this.doctorService = doctorService;
        this.doctorScheduleService = doctorScheduleService;
    }

    @GetMapping("/hospitals")
    public ResponseEntity<PageResponseDto<HospitalDto>> getHospitals(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("name").ascending());
        return ResponseEntity.ok(hospitalService.getActiveHospitals(city, search, pageable));
    }

    @GetMapping("/hospitals/{hospitalId}")
    public ResponseEntity<HospitalDto> getHospitalById(@PathVariable Long hospitalId) {
        return ResponseEntity.ok(hospitalService.getHospitalById(hospitalId));
    }

    @GetMapping("/hospitals/{hospitalId}/doctors")
    public ResponseEntity<PageResponseDto<DoctorDto>> getDoctorsByHospital(
            @PathVariable Long hospitalId,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        hospitalService.getHospitalById(hospitalId);
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by("id").ascending());
        return ResponseEntity.ok(doctorService.getActiveDoctorsByHospital(hospitalId, specialization, search, pageable));
    }

    @GetMapping("/hospitals/{hospitalId}/specializations")
    public ResponseEntity<List<String>> getSpecializations(@PathVariable Long hospitalId) {
        hospitalService.getHospitalById(hospitalId);
        return ResponseEntity.ok(doctorService.getSpecializationsByHospital(hospitalId));
    }

    @GetMapping("/doctors/{doctorId}")
    public ResponseEntity<DoctorDto> getDoctorById(@PathVariable Long doctorId) {
        return ResponseEntity.ok(getDoctorAtActiveHospital(doctorId));
    }

    @GetMapping("/doctors/{doctorId}/schedules")
    public ResponseEntity<List<DoctorScheduleDto>> getDoctorSchedules(@PathVariable Long doctorId) {
        getDoctorAtActiveHospital(doctorId);
        return ResponseEntity.ok(doctorScheduleService.getDoctorSchedules(doctorId));
    }

    @GetMapping("/doctors/{doctorId}/available-slots")
    public ResponseEntity<List<AvailableSlotDto>> getAvailableSlots(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        getDoctorAtActiveHospital(doctorId);
        return ResponseEntity.ok(doctorScheduleService.getAvailableSlots(doctorId, date));
    }
    private DoctorDto getDoctorAtActiveHospital(Long doctorId) {
        DoctorDto doctor = doctorService.getDoctorById(doctorId);
        hospitalService.getHospitalById(doctor.getHospitalId());
        return doctor;
    }
}
