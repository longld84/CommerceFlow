package com.longld.commerceflow.controller.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.longld.commerceflow.dto.auth.request.GoogleLoginRequestDTO;
import com.longld.commerceflow.dto.auth.response.AuthResponseDTO;
import com.longld.commerceflow.dto.user.response.UserResponseDTO;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.exception.GlobalExceptionHandler;
import com.longld.commerceflow.service.auth.AuthService;
import com.longld.commerceflow.service.auth.OtpService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AuthControllerGoogleLoginTest {

    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Mock
    private AuthService authService;

    @Mock
    private OtpService otpService;

    @InjectMocks
    private AuthController authController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /auth/google returns 200 OK with AuthResponseDTO when ID token is valid")
    void googleLogin_ValidRequest_Returns200() throws Exception {
        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("valid-google-token");

        UserResponseDTO userResponse = UserResponseDTO.builder()
                .id(1L)
                .email("test@gmail.com")
                .fullName("Test User")
                .role("CUSTOMER")
                .isActive(true)
                .build();

        AuthResponseDTO authResponse = AuthResponseDTO.builder()
                .accessToken("access-jwt")
                .refreshToken("refresh-jwt")
                .tokenType("Bearer")
                .expiresInSeconds(900L)
                .emailVerified(true)
                .user(userResponse)
                .build();

        when(authService.googleLogin(any(GoogleLoginRequestDTO.class))).thenReturn(authResponse);

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Login with Google successful"))
                .andExpect(jsonPath("$.data.accessToken").value("access-jwt"))
                .andExpect(jsonPath("$.data.refreshToken").value("refresh-jwt"))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.data.user.email").value("test@gmail.com"));
    }

    @Test
    @DisplayName("POST /auth/google returns 400 Bad Request when idToken is blank")
    void googleLogin_BlankIdToken_Returns400() throws Exception {
        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("   ");

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(ErrorCode.VALIDATION_ERROR.getCode()))
                .andExpect(jsonPath("$.data.idToken").value("Google ID Token không được để trống"));

        verify(authService, never()).googleLogin(any());
    }

    @Test
    @DisplayName("POST /auth/google returns 401 Unauthorized when Google ID token is invalid")
    void googleLogin_InvalidGoogleToken_Returns401() throws Exception {
        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("invalid-token");

        when(authService.googleLogin(any(GoogleLoginRequestDTO.class)))
                .thenThrow(new AppException(ErrorCode.GOOGLE_ID_TOKEN_INVALID));

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(ErrorCode.GOOGLE_ID_TOKEN_INVALID.getCode()));
    }

    @Test
    @DisplayName("POST /auth/google returns 403 Forbidden when user account is inactive")
    void googleLogin_AccountInactive_Returns403() throws Exception {
        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("valid-token-inactive-user");

        when(authService.googleLogin(any(GoogleLoginRequestDTO.class)))
                .thenThrow(new AppException(ErrorCode.ACCOUNT_INACTIVE));

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(ErrorCode.ACCOUNT_INACTIVE.getCode()));
    }
}

