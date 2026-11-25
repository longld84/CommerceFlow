package com.longld.commerceflow.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThat;

class ErrorCodeSocialAuthTest {

    @Test
    @DisplayName("Verify social auth error codes are configured correctly")
    void verifySocialAuthErrorCodes() {
        assertThat(ErrorCode.GOOGLE_ID_TOKEN_INVALID.getCode()).isEqualTo(1021);
        assertThat(ErrorCode.GOOGLE_ID_TOKEN_INVALID.getHttpStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);

        assertThat(ErrorCode.GOOGLE_AUTH_FAILED.getCode()).isEqualTo(1022);
        assertThat(ErrorCode.GOOGLE_AUTH_FAILED.getHttpStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        assertThat(ErrorCode.ACCOUNT_INACTIVE.getCode()).isEqualTo(1023);
        assertThat(ErrorCode.ACCOUNT_INACTIVE.getHttpStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        assertThat(ErrorCode.SOCIAL_ACCOUNT_ALREADY_LINKED.getCode()).isEqualTo(1024);
        assertThat(ErrorCode.SOCIAL_ACCOUNT_ALREADY_LINKED.getHttpStatusCode()).isEqualTo(HttpStatus.CONFLICT);
    }
}

