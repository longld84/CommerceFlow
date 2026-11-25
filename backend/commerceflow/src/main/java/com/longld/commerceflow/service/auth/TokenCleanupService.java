package com.longld.commerceflow.service.auth;

import com.longld.commerceflow.repository.auth.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class TokenCleanupService {

    private final RefreshTokenRepository refreshTokenRepository;

    /**
     * Dọn dẹp định kỳ toàn bộ refresh token đã hết hạn hoặc bị revoke trên toàn hệ thống (chạy lúc 2:00 AM hàng ngày).
     * BẮT BUỘC: Có @Transactional để tránh TransactionRequiredException với query @Modifying của Spring Data JPA.
     */
    @Scheduled(cron = "${app.scheduled.token-cleanup-cron:0 0 2 * * ?}")
    @Transactional
    public void purgeSystemExpiredTokens() {
        log.info("Starting scheduled purge of expired/revoked refresh tokens...");
        refreshTokenRepository.deleteAllExpiredOrRevoked(LocalDateTime.now());
        log.info("Finished scheduled purge of expired/revoked refresh tokens.");
    }
}

