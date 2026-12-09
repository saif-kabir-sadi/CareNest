package com.carenest.backend.dto;

import com.carenest.backend.model.Appointment;
import com.carenest.backend.model.AppointmentStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public class AppointmentDto {
    private Long id;
    private Long hospitalId;
    private String hospitalName;
    private Long doctorId;
    private String doctorName;
    private String specialization;
    private String chamberRoom;
    private Long patientId;
    private String patientName;
    private String patientEmail;
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private int tokenNumber;
    private AppointmentStatus status;
    private String symptoms;
    private String committeeNotes;
    private boolean hasPrescription;
    private Instant createdAt;

    public AppointmentDto() {
    }

    public static AppointmentDto from(Appointment appointment, boolean hasPrescription) {
        AppointmentDto dto = new AppointmentDto();
        dto.setId(appointment.getId());
        dto.setHospitalId(appointment.getHospital().getId());
        dto.setHospitalName(appointment.getHospital().getName());
        dto.setDoctorId(appointment.getDoctor().getId());
        dto.setDoctorName(appointment.getDoctor().getUser().getFullName());
        dto.setSpecialization(appointment.getDoctor().getSpecialization());
        dto.setChamberRoom(appointment.getDoctor().getChamberRoom());
        dto.setPatientId(appointment.getPatient().getId());
        dto.setPatientName(appointment.getPatient().getFullName());
        dto.setPatientEmail(appointment.getPatient().getEmail());
        dto.setAppointmentDate(appointment.getAppointmentDate());
        dto.setStartTime(appointment.getStartTime());
        dto.setEndTime(appointment.getEndTime());
        dto.setTokenNumber(appointment.getTokenNumber());
        dto.setStatus(appointment.getStatus());
        dto.setSymptoms(appointment.getSymptoms());
        dto.setCommitteeNotes(appointment.getCommitteeNotes());
        dto.setHasPrescription(hasPrescription);
        dto.setCreatedAt(appointment.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getChamberRoom() {
        return chamberRoom;
    }

    public void setChamberRoom(String chamberRoom) {
        this.chamberRoom = chamberRoom;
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

    public String getPatientEmail() {
        return patientEmail;
    }

    public void setPatientEmail(String patientEmail) {
        this.patientEmail = patientEmail;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalTime endTime) {
        this.endTime = endTime;
    }

    public int getTokenNumber() {
        return tokenNumber;
    }

    public void setTokenNumber(int tokenNumber) {
        this.tokenNumber = tokenNumber;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getCommitteeNotes() {
        return committeeNotes;
    }

    public void setCommitteeNotes(String committeeNotes) {
        this.committeeNotes = committeeNotes;
    }

    public boolean isHasPrescription() {
        return hasPrescription;
    }

    public void setHasPrescription(boolean hasPrescription) {
        this.hasPrescription = hasPrescription;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
