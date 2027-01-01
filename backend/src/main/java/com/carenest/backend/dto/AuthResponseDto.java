package com.carenest.backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonIgnore;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class AuthResponseDto {
    private String token;
    private UserSummaryDto user;
    private String credentialStamp;

    public AuthResponseDto() {
    }

    public AuthResponseDto(String token, UserSummaryDto user, String credentialStamp) {
        this.token = token;
        this.user = user;
        this.credentialStamp = credentialStamp;
    }

    @JsonIgnore
    public String credentialStamp() {
        return credentialStamp;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public UserSummaryDto getUser() {
        return user;
    }

    public void setUser(UserSummaryDto user) {
        this.user = user;
    }
}
