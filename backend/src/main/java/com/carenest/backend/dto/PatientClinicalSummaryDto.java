package com.carenest.backend.dto;

import java.util.List;

public class PatientClinicalSummaryDto {
    private AppointmentDto appointment;
    private PatientProfileDto patientProfile;
    private List<PrescriptionDto> pastPrescriptions;
    private List<LabReportDto> labReports;

    public PatientClinicalSummaryDto() {
    }

    public PatientClinicalSummaryDto(AppointmentDto appointment, PatientProfileDto patientProfile,
                                     List<PrescriptionDto> pastPrescriptions, List<LabReportDto> labReports) {
        this.appointment = appointment;
        this.patientProfile = patientProfile;
        this.pastPrescriptions = pastPrescriptions;
        this.labReports = labReports;
    }

    public AppointmentDto getAppointment() {
        return appointment;
    }

    public void setAppointment(AppointmentDto appointment) {
        this.appointment = appointment;
    }

    public PatientProfileDto getPatientProfile() {
        return patientProfile;
    }

    public void setPatientProfile(PatientProfileDto patientProfile) {
        this.patientProfile = patientProfile;
    }

    public List<PrescriptionDto> getPastPrescriptions() {
        return pastPrescriptions;
    }

    public void setPastPrescriptions(List<PrescriptionDto> pastPrescriptions) {
        this.pastPrescriptions = pastPrescriptions;
    }

    public List<LabReportDto> getLabReports() {
        return labReports;
    }

    public void setLabReports(List<LabReportDto> labReports) {
        this.labReports = labReports;
    }
}
