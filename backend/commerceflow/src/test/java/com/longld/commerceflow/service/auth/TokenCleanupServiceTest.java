package com.longld.commerceflow.service.auth;

import com.longld.commerceflow.repository.auth.RefreshTokenRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class TokenCleanupServiceTest {

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @InjectMocks
    private TokenCleanupService tokenCleanupService;

    @Test
    @DisplayName("purgeSystemExpiredTokens should call deleteAllExpiredOrRevoked with current timestamp")
    void purgeSystemExpiredTokens_ShouldCallRepository() {
        LocalDateTime before = LocalDateTime.now().minusSeconds(1);

        tokenCleanupService.purgeSystemExpiredTokens();

        ArgumentCaptor<LocalDateTime> captor = ArgumentCaptor.forClass(LocalDateTime.class);
        verify(refreshTokenRepository).deleteAllExpiredOrRevoked(captor.capture());

        LocalDateTime capturedTime = captor.getValue();
        assertThat(capturedTime).isAfterOrEqualTo(before);
        assertThat(capturedTime).isBeforeOrEqualTo(LocalDateTime.now().plusSeconds(1));
    }
}

