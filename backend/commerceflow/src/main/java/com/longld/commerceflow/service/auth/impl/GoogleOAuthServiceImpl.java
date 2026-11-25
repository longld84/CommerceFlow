package com.longld.commerceflow.service.auth.impl;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.service.auth.GoogleOAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class GoogleOAuthServiceImpl implements GoogleOAuthService {

    private final GoogleIdTokenVerifier googleIdTokenVerifier;

    @Override
    public GoogleIdToken.Payload verifyIdToken(String idTokenString) {
        try {
            GoogleIdToken googleIdToken = googleIdTokenVerifier.verify(idTokenString);
            if (googleIdToken == null) {
                log.warn("Invalid Google ID Token received: verifier returned null");
                throw new AppException(ErrorCode.GOOGLE_ID_TOKEN_INVALID);
            }

            GoogleIdToken.Payload payload = googleIdToken.getPayload();
            if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
                log.warn("Google account email is not verified: {}", payload.getEmail());
                throw new AppException(ErrorCode.GOOGLE_AUTH_FAILED, "Google email is not verified");
            }

            return payload;
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error verifying Google ID token: {}", e.getMessage(), e);
            throw new AppException(ErrorCode.GOOGLE_ID_TOKEN_INVALID);
        }
    }
}

