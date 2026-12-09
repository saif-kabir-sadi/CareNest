package com.carenest.backend.dto;

import com.carenest.backend.model.Prescription;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class PrescriptionDto {
    private Long id;
    private Long appointmentId;
    private Long hospitalId;
    private String hospitalName;
    private String hospitalAddress;
    private String hospitalPhone;
    private Long doctorId;
    private String doctorName;
    private String doctorSpecialization;
    private String doctorQualification;
    private Long patientId;
    private String patientName;
    private LocalDate appointmentDate;
    private String diagnosis;
    private String clinicalNotes;
    private List<MedicationItemDto> medications;
    private String lifestyleGuidelines;
    private String dietaryAdvice;
    private String precautions;
    private String recommendedTests;
    private LocalDate followUpDate;
    private Instant createdAt;

    public PrescriptionDto() {
    }

    public static PrescriptionDto from(Prescription rx, List<MedicationItemDto> medications) {
        PrescriptionDto dto = new PrescriptionDto();
        dto.setId(rx.getId());
        dto.setAppointmentId(rx.getAppointment().getId());
        dto.setHospitalId(rx.getHospital().getId());
        dto.setHospitalName(rx.getHospital().getName());
        dto.setHospitalAddress(rx.getHospital().getAddress());
        dto.setHospitalPhone(rx.getHospital().getPhone());
        dto.setDoctorId(rx.getDoctor().getId());
        dto.setDoctorName(rx.getDoctor().getUser().getFullName());
        dto.setDoctorSpecialization(rx.getDoctor().getSpecialization());
        dto.setDoctorQualification(rx.getDoctor().getQualification());
        dto.setPatientId(rx.getPatient().getId());
        dto.setPatientName(rx.getPatient().getFullName());
        dto.setAppointmentDate(rx.getAppointment().getAppointmentDate());
        dto.setDiagnosis(rx.getDiagnosis());
        dto.setClinicalNotes(rx.getClinicalNotes());
        dto.setMedications(medications);
        dto.setLifestyleGuidelines(rx.getLifestyleGuidelines());
        dto.setDietaryAdvice(rx.getDietaryAdvice());
        dto.setPrecautions(rx.getPrecautions());
        dto.setRecommendedTests(rx.getRecommendedTests());
        dto.setFollowUpDate(rx.getFollowUpDate());
        dto.setCreatedAt(rx.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public Long getHospitalId() {
        return hospitalId;
    }

    public void setHospitalId(Long hospitalId) {
        this.hospitalId = hospitalId;
    }

    public String getHospitalName() {
        return hospitalName;
    }

    public void setHospitalName(String hospitalName) {
        this.hospitalName = hospitalName;
    }

    public String getHospitalAddress() {
        return hospitalAddress;
    }

    public void setHospitalAddress(String hospitalAddress) {
        this.hospitalAddress = hospitalAddress;
    }

    public String getHospitalPhone() {
        return hospitalPhone;
    }

    public void setHospitalPhone(String hospitalPhone) {
        this.hospitalPhone = hospitalPhone;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDoctorSpecialization() {
        return doctorSpecialization;
    }

    public void setDoctorSpecialization(String doctorSpecialization) {
        this.doctorSpecialization = doctorSpecialization;
    }

    public String getDoctorQualification() {
        return doctorQualification;
    }

    public void setDoctorQualification(String doctorQualification) {
        this.doctorQualification = doctorQualification;
    }

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getClinicalNotes() {
        return clinicalNotes;
    }

    public void setClinicalNotes(String clinicalNotes) {
        this.clinicalNotes = clinicalNotes;
    }

    public List<MedicationItemDto> getMedications() {
        return medications;
    }

    public void setMedications(List<MedicationItemDto> medications) {
        this.medications = medications;
    }

    public String getLifestyleGuidelines() {
        return lifestyleGuidelines;
    }

    public void setLifestyleGuidelines(String lifestyleGuidelines) {
        this.lifestyleGuidelines = lifestyleGuidelines;
    }

    public String getDietaryAdvice() {
        return dietaryAdvice;
    }

    public void setDietaryAdvice(String dietaryAdvice) {
        this.dietaryAdvice = dietaryAdvice;
    }

    public String getPrecautions() {
        return precautions;
    }

    public void setPrecautions(String precautions) {
        this.precautions = precautions;
    }

    public String getRecommendedTests() {
        return recommendedTests;
    }

    public void setRecommendedTests(String recommendedTests) {
        this.recommendedTests = recommendedTests;
    }

    public LocalDate getFollowUpDate() {
        return followUpDate;
    }

    public void setFollowUpDate(LocalDate followUpDate) {
        this.followUpDate = followUpDate;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
