package com.longld.commerceflow.service.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.service.auth.impl.GoogleOAuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.security.GeneralSecurityException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GoogleOAuthServiceTest {

    @Mock
    private GoogleIdTokenVerifier googleIdTokenVerifier;

    @InjectMocks
    private GoogleOAuthServiceImpl googleOAuthService;

    private GoogleIdToken.Payload validPayload;
    private GoogleIdToken mockGoogleIdToken;

    @BeforeEach
    void setUp() {
        validPayload = new GoogleIdToken.Payload();
        validPayload.setEmail("testuser@gmail.com");
        validPayload.setEmailVerified(true);
        validPayload.setSubject("google-sub-123456");
        validPayload.set("name", "Test User");
        validPayload.set("picture", "https://avatar.google.com/test.jpg");

        mockGoogleIdToken = mock(GoogleIdToken.class);
    }

    @Test
    @DisplayName("verifyIdToken returns payload successfully when ID token is valid and email is verified")
    void verifyIdToken_Success() throws Exception {
        when(mockGoogleIdToken.getPayload()).thenReturn(validPayload);
        when(googleIdTokenVerifier.verify("valid-id-token")).thenReturn(mockGoogleIdToken);

        GoogleIdToken.Payload result = googleOAuthService.verifyIdToken("valid-id-token");

        assertThat(result).isNotNull();
        assertThat(result.getEmail()).isEqualTo("testuser@gmail.com");
        assertThat(result.getEmailVerified()).isTrue();
        assertThat(result.getSubject()).isEqualTo("google-sub-123456");
        assertThat(result.get("name")).isEqualTo("Test User");
        assertThat(result.get("picture")).isEqualTo("https://avatar.google.com/test.jpg");
    }

    @Test
    @DisplayName("verifyIdToken throws GOOGLE_ID_TOKEN_INVALID when verifier returns null")
    void verifyIdToken_InvalidToken_ThrowsAppException() throws Exception {
        when(googleIdTokenVerifier.verify("invalid-token")).thenReturn(null);

        assertThatThrownBy(() -> googleOAuthService.verifyIdToken("invalid-token"))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.GOOGLE_ID_TOKEN_INVALID);
    }

    @Test
    @DisplayName("verifyIdToken throws GOOGLE_AUTH_FAILED when email is not verified by Google")
    void verifyIdToken_EmailNotVerified_ThrowsAppException() throws Exception {
        GoogleIdToken.Payload unverifiedPayload = new GoogleIdToken.Payload();
        unverifiedPayload.setEmail("unverified@gmail.com");
        unverifiedPayload.setEmailVerified(false);

        when(mockGoogleIdToken.getPayload()).thenReturn(unverifiedPayload);
        when(googleIdTokenVerifier.verify("unverified-token")).thenReturn(mockGoogleIdToken);

        assertThatThrownBy(() -> googleOAuthService.verifyIdToken("unverified-token"))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.GOOGLE_AUTH_FAILED);
    }

    @Test
    @DisplayName("verifyIdToken throws GOOGLE_ID_TOKEN_INVALID when verifier throws GeneralSecurityException")
    void verifyIdToken_GeneralSecurityException_ThrowsAppException() throws Exception {
        when(googleIdTokenVerifier.verify(anyString())).thenThrow(new GeneralSecurityException("Signature verification failed"));

        assertThatThrownBy(() -> googleOAuthService.verifyIdToken("corrupted-token"))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.GOOGLE_ID_TOKEN_INVALID);
    }

    @Test
    @DisplayName("verifyIdToken throws GOOGLE_ID_TOKEN_INVALID when verifier throws IOException")
    void verifyIdToken_IOException_ThrowsAppException() throws Exception {
        when(googleIdTokenVerifier.verify(anyString())).thenThrow(new IOException("Network error fetching JWKS"));

        assertThatThrownBy(() -> googleOAuthService.verifyIdToken("network-fail-token"))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.GOOGLE_ID_TOKEN_INVALID);
    }
}

