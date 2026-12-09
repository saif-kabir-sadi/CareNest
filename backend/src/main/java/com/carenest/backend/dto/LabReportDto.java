package com.carenest.backend.dto;

import com.carenest.backend.model.LabReport;
import com.carenest.backend.model.LabResultFlag;

import java.time.Instant;

public class LabReportDto {
    private Long id;
    private Long hospitalId;
    private String hospitalName;
    private Long patientId;
    private String patientName;
    private Long appointmentId;
    private String uploadedByName;
    private String testName;
    private String testCategory;
    private String resultSummary;
    private String referenceRange;
    private LabResultFlag statusFlag;
    private String remarks;
    private String fileName;
    private String contentType;
    private long fileSizeBytes;
    private Instant uploadedAt;

    public LabReportDto() {
    }

    public static LabReportDto from(LabReport report) {
        LabReportDto dto = new LabReportDto();
        dto.setId(report.getId());
        dto.setHospitalId(report.getHospital().getId());
        dto.setHospitalName(report.getHospital().getName());
        dto.setPatientId(report.getPatient().getId());
        dto.setPatientName(report.getPatient().getFullName());
        dto.setAppointmentId(report.getAppointment() != null ? report.getAppointment().getId() : null);
        dto.setUploadedByName(report.getUploadedBy().getFullName());
        dto.setTestName(report.getTestName());
        dto.setTestCategory(report.getTestCategory());
        dto.setResultSummary(report.getResultSummary());
        dto.setReferenceRange(report.getReferenceRange());
        dto.setStatusFlag(report.getStatusFlag());
        dto.setRemarks(report.getRemarks());
        dto.setFileName(report.getFileName());
        dto.setContentType(report.getContentType());
        dto.setFileSizeBytes(report.getFileSizeBytes());
        dto.setUploadedAt(report.getUploadedAt());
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

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public String getUploadedByName() {
        return uploadedByName;
    }

    public void setUploadedByName(String uploadedByName) {
        this.uploadedByName = uploadedByName;
    }

    public String getTestName() {
        return testName;
    }

    public void setTestName(String testName) {
        this.testName = testName;
    }

    public String getTestCategory() {
        return testCategory;
    }

    public void setTestCategory(String testCategory) {
        this.testCategory = testCategory;
    }

    public String getResultSummary() {
        return resultSummary;
    }

    public void setResultSummary(String resultSummary) {
        this.resultSummary = resultSummary;
    }

    public String getReferenceRange() {
        return referenceRange;
    }

    public void setReferenceRange(String referenceRange) {
        this.referenceRange = referenceRange;
    }

    public LabResultFlag getStatusFlag() {
        return statusFlag;
    }

    public void setStatusFlag(LabResultFlag statusFlag) {
        this.statusFlag = statusFlag;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public long getFileSizeBytes() {
        return fileSizeBytes;
    }

    public void setFileSizeBytes(long fileSizeBytes) {
        this.fileSizeBytes = fileSizeBytes;
    }

    public Instant getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(Instant uploadedAt) {
        this.uploadedAt = uploadedAt;
    }
}
