package com.carenest.backend.service;

import com.carenest.backend.dto.AuthResponseDto;
import com.carenest.backend.dto.LoginRequestDto;
import com.carenest.backend.dto.RegisterRequestDto;
import com.carenest.backend.dto.UserSummaryDto;

public interface AuthService {

    AuthResponseDto registerPatient(RegisterRequestDto request);

    AuthResponseDto login(LoginRequestDto request);

    UserSummaryDto getCurrentUser();
}
