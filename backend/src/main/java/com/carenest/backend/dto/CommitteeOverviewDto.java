package com.carenest.backend.dto;

public class CommitteeOverviewDto {
    private Long hospitalId;
    private String hospitalName;
    private long activeDoctors;
    private long activeLabAssistants;
    private long activeScheduleBlocks;
    private long todayAppointments;
    private long pendingAppointments;
    private long totalLabReports;

    public CommitteeOverviewDto() {
    }

    public CommitteeOverviewDto(Long hospitalId, String hospitalName, long activeDoctors,
                                long activeLabAssistants, long activeScheduleBlocks) {
        this(hospitalId, hospitalName, activeDoctors, activeLabAssistants, activeScheduleBlocks, 0, 0, 0);
    }

    public CommitteeOverviewDto(Long hospitalId, String hospitalName, long activeDoctors,
                                long activeLabAssistants, long activeScheduleBlocks,
                                long todayAppointments, long pendingAppointments, long totalLabReports) {
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.activeDoctors = activeDoctors;
        this.activeLabAssistants = activeLabAssistants;
        this.activeScheduleBlocks = activeScheduleBlocks;
        this.todayAppointments = todayAppointments;
        this.pendingAppointments = pendingAppointments;
        this.totalLabReports = totalLabReports;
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

    public long getActiveDoctors() {
        return activeDoctors;
    }

    public void setActiveDoctors(long activeDoctors) {
        this.activeDoctors = activeDoctors;
    }

    public long getActiveLabAssistants() {
        return activeLabAssistants;
    }

    public void setActiveLabAssistants(long activeLabAssistants) {
        this.activeLabAssistants = activeLabAssistants;
    }

    public long getActiveScheduleBlocks() {
        return activeScheduleBlocks;
    }

    public void setActiveScheduleBlocks(long activeScheduleBlocks) {
        this.activeScheduleBlocks = activeScheduleBlocks;
    }

    public long getTodayAppointments() {
        return todayAppointments;
    }

    public void setTodayAppointments(long todayAppointments) {
        this.todayAppointments = todayAppointments;
    }

    public long getPendingAppointments() {
        return pendingAppointments;
    }

    public void setPendingAppointments(long pendingAppointments) {
        this.pendingAppointments = pendingAppointments;
    }

    public long getTotalLabReports() {
        return totalLabReports;
    }

    public void setTotalLabReports(long totalLabReports) {
        this.totalLabReports = totalLabReports;
    }
}
