package com.longld.commerceflow.repository.auth;

import com.longld.commerceflow.entity.auth.RefreshToken;
import com.longld.commerceflow.entity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByToken(String token);

    Optional<RefreshToken> findByTokenAndRevokedFalse(String token);

    List<RefreshToken> findAllByUserAndRevokedFalseOrderByCreatedAtAsc(User user);

    @Modifying
    @Query("DELETE FROM RefreshToken r WHERE r.user = :user AND (r.expiryDate < :now OR r.revoked = true)")
    void deleteExpiredOrRevokedByUser(@Param("user") User user, @Param("now") LocalDateTime now);

    @Modifying
    @Query("DELETE FROM RefreshToken r WHERE r.expiryDate < :now OR r.revoked = true")
    void deleteAllExpiredOrRevoked(@Param("now") LocalDateTime now);

    void deleteByUser(User user);
}
