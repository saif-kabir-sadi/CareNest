package com.carenest.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.time.LocalDate;
import java.util.List;

public class CreatePrescriptionRequestDto {

    @NotBlank(message = "Diagnosis is required")
    private String diagnosis;

    private String clinicalNotes;

    @NotEmpty(message = "At least one medication must be included")
    @Valid
    private List<MedicationItemDto> medications;

    private String lifestyleGuidelines;
    private String dietaryAdvice;
    private String precautions;
    private String recommendedTests;
    private LocalDate followUpDate;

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
}
