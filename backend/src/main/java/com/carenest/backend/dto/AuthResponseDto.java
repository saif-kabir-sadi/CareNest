package com.carenest.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;

public class AuthResponseDto {
    private UserSummaryDto user;
    private String credentialStamp;

    public AuthResponseDto() {
    }

    public AuthResponseDto(UserSummaryDto user, String credentialStamp) {
        this.user = user;
        this.credentialStamp = credentialStamp;
    }

    @JsonIgnore
    public String credentialStamp() {
        return credentialStamp;
    }

    public UserSummaryDto getUser() {
        return user;
    }

    public void setUser(UserSummaryDto user) {
        this.user = user;
    }
}
