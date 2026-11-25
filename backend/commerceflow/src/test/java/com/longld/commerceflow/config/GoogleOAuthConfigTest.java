package com.longld.commerceflow.config;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class GoogleOAuthConfigTest {

    @Test
    @DisplayName("googleIdTokenVerifier Bean initializes properly with Google client ID")
    void googleIdTokenVerifier_ShouldInitializeNonNullBean() {
        GoogleOAuthConfig config = new GoogleOAuthConfig();
        ReflectionTestUtils.setField(config, "googleClientId", "test-client-id.apps.googleusercontent.com");

        GoogleIdTokenVerifier verifier = config.googleIdTokenVerifier();

        assertThat(verifier).isNotNull();
        assertThat(verifier.getAudience()).contains("test-client-id.apps.googleusercontent.com");
    }
}

