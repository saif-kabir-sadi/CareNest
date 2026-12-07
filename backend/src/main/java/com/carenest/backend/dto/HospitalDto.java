package com.carenest.backend.dto;

import com.carenest.backend.model.Hospital;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class HospitalDto {

    private Long id;

    @NotBlank(message = "Hospital name is required")
    @Size(max = 150)
    private String name;

    @NotBlank(message = "Hospital code is required")
    @Size(max = 30)
    private String code;

    @NotBlank(message = "Address is required")
    @Size(max = 255)
    private String address;

    @NotBlank(message = "City is required")
    @Size(max = 80)
    private String city;

    @NotBlank(message = "Phone is required")
    @Size(max = 30)
    private String phone;

    @Email(message = "Valid email is required")
    private String email;

    private String description;
    private boolean emergencyAvailable = true;
    private boolean active = true;

    public HospitalDto() {
    }

    public static HospitalDto from(Hospital hospital) {
        HospitalDto dto = new HospitalDto();
        dto.setId(hospital.getId());
        dto.setName(hospital.getName());
        dto.setCode(hospital.getCode());
        dto.setAddress(hospital.getAddress());
        dto.setCity(hospital.getCity());
        dto.setPhone(hospital.getPhone());
        dto.setEmail(hospital.getEmail());
        dto.setDescription(hospital.getDescription());
        dto.setEmergencyAvailable(hospital.isEmergencyAvailable());
        dto.setActive(hospital.isActive());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public boolean isEmergencyAvailable() {
        return emergencyAvailable;
    }

    public void setEmergencyAvailable(boolean emergencyAvailable) {
        this.emergencyAvailable = emergencyAvailable;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
