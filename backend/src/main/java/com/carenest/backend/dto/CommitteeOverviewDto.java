package com.carenest.backend.dto;

public class CommitteeOverviewDto {
    private Long hospitalId;
    private String hospitalName;
    private long activeDoctors;
    private long activeLabAssistants;
    private long activeScheduleBlocks;

    public CommitteeOverviewDto() {
    }

    public CommitteeOverviewDto(Long hospitalId, String hospitalName, long activeDoctors,
                                long activeLabAssistants, long activeScheduleBlocks) {
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.activeDoctors = activeDoctors;
        this.activeLabAssistants = activeLabAssistants;
        this.activeScheduleBlocks = activeScheduleBlocks;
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
}
