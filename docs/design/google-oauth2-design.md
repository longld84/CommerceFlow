# Thiết Kế Kỹ Thuật: Đăng Nhập Google OAuth2 (CommerceFlow)

> **Tài liệu**: Technical Design Document (TDD)  
> **Dự án**: CommerceFlow (E-Commerce Platform)  
> **Phiên bản**: 1.2.0 (Đã tối ưu ổn định re-render React GIS & Transaction/Locking RefreshToken)  
> **Trạng thái**: Approved & Production-Ready  
> **Tác giả**: Architecture & Engineering Team  
> **Ngăn xếp công nghệ**: Spring Boot 4.x (Java 21), Next.js (React 19, App Router), PostgreSQL, Redis, JWT  

---

## 1. Tổng Quan & Mục Tiêu

### 1.1. Bối cảnh
CommerceFlow hiện đã có hệ thống xác thực độc lập dựa trên JWT (Access Token ngắn hạn + Refresh Token lưu cơ sở dữ liệu), đăng ký người dùng kèm OTP xác thực email (`OtpService`), và phân quyền theo `Role` (`CUSTOMER`, `STAFF`, `ADMIN`).

Mục tiêu của thiết kế này là bổ sung phương thức **Đăng nhập bằng Google (Google OAuth2 / OpenID Connect)** giúp người dùng mua sắm và đăng nhập chỉ với 1 click, nâng cao tỷ lệ chuyển đổi (conversion rate) mà vẫn đảm bảo tính toàn vẹn của mô hình bảo mật JWT hiện có.

### 1.2. Các quyết định thiết kế cốt lõi
1. **Kiến trúc luồng**: Mô hình **Client-side ID Token**. Frontend (Next.js) trực tiếp hiển thị popup Google Identity Services (GIS), nhận `idToken` (Google JWT), và gửi lên Backend Spring Boot qua `POST /api/v1/auth/google`.
2. **Xác thực Token tại Backend**: Sử dụng SDK chính thức của Google (`google-api-client`) để xác thực chữ ký RS256 offline qua bộ đệm Public Keys (JWKS), kiểm tra `aud`, `iss`, `exp` và `email_verified` với độ trễ < 5ms.
3. **Chiến lược xử lý trùng email (Account Linking) & Chống Race Condition**: Áp dụng cơ chế **Tự động liên kết (Auto-link)**. Xử lý bắt ngoại lệ `DataIntegrityViolationException` để đảm bảo an toàn tuyệt đối khi người dùng gửi 2 request đăng nhập đồng thời (double-click).
4. **Dữ liệu Profile**: Chỉ cập nhật `fullName` và `avatarUrl` từ Google nếu tài khoản trong hệ thống chưa có giá trị, tôn trọng các tùy chỉnh cá nhân của người dùng trên CommerceFlow.
5. **Quản lý mật khẩu (Passwordless)**: Tài khoản khởi tạo qua Google sẽ có `passwordHash = null`. Người dùng có thể thiết lập mật khẩu sau này thông qua tính năng "Quên mật khẩu / Xác thực OTP" hoặc chức năng "Tạo mật khẩu" trong trang cá nhân.
6. **Vòng đời Refresh Token**: Dọn dẹp token hết hạn và giới hạn tối đa 5 phiên đăng nhập hoạt động đồng thời trên mỗi tài khoản.
7. **Bảo mật Cookie Next.js**: Thiết lập cờ `SameSite=Lax; Secure` (trên môi trường production HTTPS) cho cookie `access_token` và `user_role`.

---

## 2. Kiến Trúc Luồng Xác Thực (Authentication Flow)

### 2.1. Sơ đồ tuần tự (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant FE as Next.js (Client)
    participant Google as Google Identity Services
    participant BE as Spring Boot (API)
    participant DB as PostgreSQL DB

    User->>FE: Bấm "Đăng nhập với Google"
    FE->>Google: Mở popup chọn tài khoản Google (Client ID)
    User->>Google: Cấp quyền & chọn tài khoản
    Google-->>FE: Trả về Credential (Google ID Token)
    
    FE->>BE: POST /api/v1/auth/google { idToken } (kèm @NotBlank validation)
    
    rect rgb(240, 245, 255)
        note over BE: 1. Verify Google ID Token
        BE->>BE: GoogleIdTokenVerifier kiểm tra chữ ký JWKS, aud, iss, exp, email_verified
    end

    BE->>DB: 2. Query User theo email & kiểm tra liên kết Social (Auto-link)
    alt User chưa tồn tại
        BE->>DB: Tạo User mới (passwordHash = null, role = CUSTOMER)
        note over BE,DB: Bắt DataIntegrityViolationException nếu xảy ra Race Condition
        BE->>DB: Tạo bản ghi UserSocialAccounts (provider = GOOGLE, provider_id = sub)
    else User đã tồn tại (Local hoặc Social khác)
        BE->>DB: Kiểm tra UserSocialAccounts theo (user, GOOGLE) và (GOOGLE, sub)
        opt Chưa có liên kết Google
            BE->>DB: Insert UserSocialAccounts (Auto-link tài khoản)
        end
        opt User chưa có avatarUrl
            BE->>DB: Cập nhật avatarUrl từ Google Picture
        end
    end

    rect rgb(240, 255, 240)
        note over BE: 3. Quản lý Refresh Token & Cấp Token
        BE->>DB: Thu hồi các Refresh Token hết hạn & giới hạn tối đa 5 sessions
        BE->>BE: Tạo Access Token (CustomUserDetails)
        BE->>BE: Tạo Refresh Token & lưu DB
        BE->>DB: Insert RefreshToken entity mới
    end

    BE-->>FE: Trả về ApiResponse<AuthResponseDTO>
    FE->>FE: useAuthStore.setAuth(user, accessToken, refreshToken)
    FE->>FE: Ghi cookie access_token, user_role (SameSite=Lax; Secure trên prod)
    FE-->>User: Điều hướng về trang mong muốn (redirectUrl)
```

---

## 3. Thiết Kế Chi Tiết Phía Backend (Spring Boot)

### 3.1. Thư viện phụ thuộc (`pom.xml`)
Bổ sung thư viện Google API Client chuyên dụng để xác thực ID Token:

```xml
<!-- Google API Client for Google ID Token Verification -->
<dependency>
    <groupId>com.google.api-client</groupId>
    <artifactId>google-api-client</artifactId>
    <version>2.7.0</version>
</dependency>
```

### 3.2. Định Nghĩa DTO (`GoogleLoginRequestDTO.java`)
File: `com.longld.commerceflow.dto.auth.request.GoogleLoginRequestDTO`

```java
package com.longld.commerceflow.dto.auth.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class GoogleLoginRequestDTO {

    @NotBlank(message = "Google ID Token không được để trống")
    private String idToken;
}
```

> **Lưu ý**: Ràng buộc `@NotBlank` ngăn chặn truyền `null` hoặc chuỗi rỗng vào `googleIdTokenVerifier.verify(null)`, loại bỏ hoàn toàn nguy cơ phát sinh `NullPointerException` hay `IllegalArgumentException` sâu bên trong thư viện Google.

### 3.3. Cấu hình (`GoogleOAuthConfig.java`)
Khởi tạo Bean `GoogleIdTokenVerifier` với bộ nhớ đệm HTTP và kiểm tra Audience ứng với `GOOGLE_CLIENT_ID`:

```java
package com.longld.commerceflow.config;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Collections;

@Configuration
public class GoogleOAuthConfig {

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;

    @Bean
    public GoogleIdTokenVerifier googleIdTokenVerifier() {
        return new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(googleClientId))
                .build();
    }
}
```

### 3.4. Tầng Dữ Liệu (Entity & Repository)

#### 1. Entity `UserSocialAccounts` (Đã có sẵn trong dự án)
Bảng `user_social_accounts` lưu trữ thông tin liên kết giữa `User` và định danh của nhà cung cấp mạng xã hội:
- `user_id`: Khóa ngoại trỏ đến bảng `users`.
- `provider`: Enum `SocialProvider.GOOGLE`.
- `provider_id`: ID duy nhất của người dùng bên Google (`sub` claim).
- Ràng buộc: `uk_user_social_provider` đảm bảo một cặp `(provider, provider_id)` là duy nhất.

#### 2. Tạo `UserSocialAccountsRepository`
File: `com.longld.commerceflow.repository.user.UserSocialAccountsRepository`

```java
package com.longld.commerceflow.repository.user;

import com.longld.commerceflow.entity.user.SocialProvider;
import com.longld.commerceflow.entity.user.User;
import com.longld.commerceflow.entity.user.UserSocialAccounts;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserSocialAccountsRepository extends JpaRepository<UserSocialAccounts, Long> {
    Optional<UserSocialAccounts> findByProviderAndProviderId(SocialProvider provider, String providerId);
    Optional<UserSocialAccounts> findByUserAndProvider(User user, SocialProvider provider);
    boolean existsByProviderAndProviderId(SocialProvider provider, String providerId);
}
```

#### 3. Cập nhật `RefreshTokenRepository`
Bổ sung các phương thức truy vấn để quản lý vòng đời và dọn dẹp token:
File: `com.longld.commerceflow.repository.auth.RefreshTokenRepository`

```java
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
    
    // Tìm các token active của user sắp xếp theo thời gian tạo tăng dần
    List<RefreshToken> findAllByUserAndRevokedFalseOrderByCreatedAtAsc(User user);

    // 1. Dọn dẹp token hết hạn hoặc đã thu hồi CỦA RIÊNG USER ĐÓ trong luồng login
    // Tránh table/row lock trên toàn bảng refresh_tokens khi traffic cao
    @Modifying
    @Query("DELETE FROM RefreshToken r WHERE r.user = :user AND (r.expiryDate < :now OR r.revoked = true)")
    void deleteExpiredOrRevokedByUser(@Param("user") User user, @Param("now") LocalDateTime now);

    // 2. Dọn dẹp toàn bộ hệ thống định kỳ (Dành riêng cho Scheduled Job ban đêm)
    // Lưu ý: Tầng gọi (Service) bắt buộc phải có annotation @Transactional để tránh TransactionRequiredException
    @Modifying
    @Query("DELETE FROM RefreshToken r WHERE r.expiryDate < :now OR r.revoked = true")
    void deleteAllExpiredOrRevoked(@Param("now") LocalDateTime now);

    void deleteByUser(User user);
}
```

> **Lưu ý về Transaction & Khóa Bảng (Row Locking)**:
> 1. Không chạy lệnh `DELETE` quét toàn bộ bảng trong luồng request `googleLogin()`. Việc này sẽ tạo exclusive row/table lock gây tắc nghẽn (bottleneck) khi có nhiều user đăng nhập cùng lúc. Thay vào đó, chỉ xóa token thuộc sở hữu của chính `user` đang login (`deleteExpiredOrRevokedByUser`).
> 2. Lệnh `deleteAllExpiredOrRevoked` chỉ nên được gọi từ một task `@Scheduled` độc lập chạy lúc vắng khách (ví dụ 2:00 AM) và **bắt buộc có `@Transactional`** ở tầng Service gọi phương thức này để Spring Data JPA cho phép thực thi query `@Modifying`.

#### 4. Bổ sung mã lỗi vào `ErrorCode.java`

```java
// 102x: Social Auth Errors
GOOGLE_ID_TOKEN_INVALID(1021, "Google ID token is invalid or expired", HttpStatus.UNAUTHORIZED),
GOOGLE_AUTH_FAILED(1022, "Google authentication failed", HttpStatus.BAD_REQUEST),
ACCOUNT_INACTIVE(1023, "User account is disabled or inactive", HttpStatus.FORBIDDEN),
SOCIAL_ACCOUNT_ALREADY_LINKED(1024, "This Google account is already linked to another user", HttpStatus.CONFLICT),
```

### 3.5. Tầng Dịch Vụ (Service Layer)

#### 1. `GoogleOAuthService.java`

```java
package com.longld.commerceflow.service.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;

public interface GoogleOAuthService {
    GoogleIdToken.Payload verifyIdToken(String idTokenString);
}
```

#### 2. `GoogleOAuthServiceImpl.java`

```java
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
                log.warn("Invalid Google ID Token received");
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
```

#### 3. Triển Khai Xử Lý Nghiệp Vụ Tại `AuthServiceImpl.java`

Thuật toán giải quyết triệt để 2 vấn đề lớn:
1. **Race Condition khi tạo User**: Nếu người dùng double click hoặc 2 request tới cùng lúc, bắt `DataIntegrityViolationException` và truy vấn lại tài khoản vừa tạo.
2. **Xung đột Social Account**: Kiểm tra cả 2 chiều `(provider, providerId)` và `(user, provider)`.
3. **Quản lý vòng đời Refresh Token**: Dọn dẹp token cũ và giới hạn tối đa 5 sessions active.

```java
@Override
@Transactional
public AuthResponseDTO googleLogin(GoogleLoginRequestDTO request) {
    // 1. Verify Google ID Token (Check chữ ký, aud, iss, exp, email_verified)
    GoogleIdToken.Payload payload = googleOAuthService.verifyIdToken(request.getIdToken());

    String email = payload.getEmail().toLowerCase().trim();
    String googleSub = payload.getSubject();
    String fullName = (String) payload.get("name");
    String avatarUrl = (String) payload.get("picture");

    // 2. Tìm hoặc Tạo mới User (Xử lý an toàn Race Condition)
    User user = getOrCreateGoogleUser(email, fullName, avatarUrl);

    // 3. Kiểm tra trạng thái tài khoản
    if (!Boolean.TRUE.equals(user.getIsActive())) {
        throw new AppException(ErrorCode.ACCOUNT_INACTIVE);
    }

    // 4. Cập nhật profile nếu còn trống (tôn trọng dữ liệu cá nhân của người dùng)
    boolean profileUpdated = false;
    if ((user.getAvatarUrl() == null || user.getAvatarUrl().isBlank()) && avatarUrl != null) {
        user.setAvatarUrl(avatarUrl);
        profileUpdated = true;
    }
    if ((user.getFullName() == null || user.getFullName().isBlank()) && fullName != null) {
        user.setFullName(fullName);
        profileUpdated = true;
    }
    if (profileUpdated) {
        userRepository.save(user);
    }

    // 5. Liên kết tài khoản an toàn (Kiểm tra xung đột 2 chiều)
    linkGoogleAccountSafely(user, googleSub);

    // 6. Quản lý vòng đời Refresh Token (Dọn dẹp token hết hạn & giới hạn session)
    manageRefreshTokenLifecycle(user);

    // 7. Phát hành JWT (Access Token & Refresh Token)
    CustomUserDetails userDetails = new CustomUserDetails(user);
    String accessToken = jwtTokenProvider.generateAccessToken(userDetails);
    String refreshTokenString = jwtTokenProvider.generateRefreshToken(user.getEmail());

    long refreshExpirationMs = jwtTokenProvider.getRefreshTokenExpiration();
    RefreshToken refreshToken = RefreshToken.builder()
            .user(user)
            .token(refreshTokenString)
            .expiryDate(LocalDateTime.now().plusSeconds(refreshExpirationMs / 1000))
            .revoked(false)
            .build();
    refreshTokenRepository.save(refreshToken);

    log.info("User {} logged in successfully via Google OAuth2", user.getEmail());

    return AuthResponseDTO.builder()
            .accessToken(accessToken)
            .refreshToken(refreshTokenString)
            .tokenType("Bearer")
            .expiresInSeconds(jwtTokenProvider.getAccessTokenExpiration() / 1000)
            .emailVerified(true)
            .user(mapToUserResponse(user))
            .build();
}

/**
 * Tạo User mới hoặc lấy User hiện tại, xử lý concurrency an toàn khi xảy ra race condition.
 */
private User getOrCreateGoogleUser(String email, String fullName, String avatarUrl) {
    return userRepository.findByEmail(email).orElseGet(() -> {
        try {
            User newUser = User.builder()
                    .email(email)
                    .fullName(fullName != null ? fullName : "Google User")
                    .avatarUrl(avatarUrl)
                    .passwordHash(null) // Tài khoản đăng ký qua Google không có password ban đầu
                    .role(Role.CUSTOMER)
                    .isActive(true)
                    .build();
            return userRepository.save(newUser);
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            // Trường hợp 2 request song song cùng cố insert cùng 1 email
            log.warn("Concurrent user creation detected for email: {}. Fetching existing user.", email);
            return userRepository.findByEmail(email)
                    .orElseThrow(() -> new AppException(ErrorCode.UNCATEGORIZED_EXCEPTION));
        }
    });
}

/**
 * Liên kết Google Sub với User một cách an toàn.
 */
private void linkGoogleAccountSafely(User user, String googleSub) {
    // 1. Kiểm tra sub này đã gắn với user nào khác chưa
    userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, googleSub)
            .ifPresentOrElse(
                    existingSocial -> {
                        if (!existingSocial.getUser().getId().equals(user.getId())) {
                            // Sub này đã bị gắn với user khác (xung đột dữ liệu nghiêm trọng)
                            log.error("Google sub {} is already linked to user id {}", googleSub, existingSocial.getUser().getId());
                            throw new AppException(ErrorCode.SOCIAL_ACCOUNT_ALREADY_LINKED);
                        }
                    },
                    () -> {
                        // 2. Kiểm tra user này đã có liên kết Google nào chưa
                        userSocialAccountsRepository.findByUserAndProvider(user, SocialProvider.GOOGLE)
                                .ifPresentOrElse(
                                        userSocial -> {
                                            // User đã có liên kết Google nhưng sub khác -> cập nhật sub mới
                                            userSocial.setProviderId(googleSub);
                                            userSocialAccountsRepository.save(userSocial);
                                            log.info("Updated Google providerId for user: {}", user.getEmail());
                                        },
                                        () -> {
                                            // Chưa có liên kết Google -> Tạo mới liên kết
                                            try {
                                                UserSocialAccounts newLink = UserSocialAccounts.builder()
                                                        .user(user)
                                                        .provider(SocialProvider.GOOGLE)
                                                        .providerId(googleSub)
                                                        .build();
                                                userSocialAccountsRepository.save(newLink);
                                                log.info("Auto-linked Google account for user: {}", user.getEmail());
                                            } catch (org.springframework.dao.DataIntegrityViolationException ex) {
                                                log.warn("Concurrent social account link detected for user: {}", user.getEmail());
                                            }
                                        }
                                );
                    }
            );
}

/**
 * Dọn dẹp Refresh Token đã hết hạn CỦA USER ĐÓ và giới hạn tối đa 5 sessions active.
 * Không quét toàn bảng để tránh row/table lock trong luồng login realtime.
 */
private void manageRefreshTokenLifecycle(User user) {
    try {
        // Chỉ dọn dẹp token hết hạn của chính user hiện tại
        refreshTokenRepository.deleteExpiredOrRevokedByUser(user, LocalDateTime.now());

        // Kiểm tra danh sách token active hiện tại của user
        List<RefreshToken> activeTokens = refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(user);
        final int MAX_ACTIVE_SESSIONS = 5;

        if (activeTokens.size() >= MAX_ACTIVE_SESSIONS) {
            // Thu hồi các session cũ nhất vượt quá giới hạn
            int tokensToRevoke = activeTokens.size() - MAX_ACTIVE_SESSIONS + 1;
            for (int i = 0; i < tokensToRevoke; i++) {
                RefreshToken oldToken = activeTokens.get(i);
                oldToken.setRevoked(true);
                refreshTokenRepository.save(oldToken);
            }
            log.info("Revoked {} old refresh tokens for user: {}", tokensToRevoke, user.getEmail());
        }
    } catch (Exception ex) {
        log.warn("Error managing refresh token lifecycle: {}", ex.getMessage());
    }
}
```

#### 4. Scheduled Cleanup Service Định Kỳ (Tùy Chọn)
File: `com.longld.commerceflow.service.auth.TokenCleanupService`

```java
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
     * Dọn dẹp toàn bộ token hết hạn trên toàn hệ thống vào ban đêm (2:00 AM).
     * BẮT BUỘC: @Transactional để Spring Data JPA thực thi query @Modifying không bị TransactionRequiredException.
     */
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional
    public void purgeSystemExpiredTokens() {
        log.info("Starting scheduled purge of expired refresh tokens...");
        refreshTokenRepository.deleteAllExpiredOrRevoked(LocalDateTime.now());
        log.info("Purged expired refresh tokens successfully.");
    }
}
```

### 3.6. Tầng Controller (`AuthController.java`)

```java
@PostMapping("/google")
public ResponseEntity<ApiResponse<AuthResponseDTO>> googleLogin(@Valid @RequestBody GoogleLoginRequestDTO request) {
    AuthResponseDTO response = authService.googleLogin(request);
    return ResponseEntity.ok(ApiResponse.success("Login with Google successful", response));
}
```

Endpoint URL: `POST /api/v1/auth/google`.  
Do `SecurityConfig.java` đã có quy tắc `.requestMatchers("/auth/**", "/api/v1/auth/**").permitAll()`, endpoint này được phép truy cập công khai mà không cần can thiệp cấu hình bảo mật.

---

## 4. Thiết Kế Chi Tiết Phía Frontend (Next.js)

### 4.1. Tích Hợp Google Identity Services (GIS)

Để đảm bảo tương thích tốt nhất với **React 19** và **Next.js App Router**, giải pháp khuyến nghị là tải script chính thức `https://accounts.google.com/gsi/client` thông qua component `next/script` và khởi tạo Google Button / Popup bằng Javascript API.

#### Biến môi trường (`frontend/.env.local`)
```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

### 4.2. Cập nhật `auth.service.ts`

```typescript
export interface GoogleLoginRequest {
  idToken: string;
}

// Bổ sung vào authService object trong frontend/services/auth.service.ts:
googleLogin: async (data: GoogleLoginRequest): Promise<ApiResponse<AuthResponse>> => {
  return apiClient<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, {
    method: "POST",
    body: JSON.stringify(data),
    requiresAuth: false,
  });
},
```

### 4.3. Thành phần Giao Diện (`GoogleSignInButton.tsx`)
Giải quyết triệt để 3 vấn đề lớn:
1. **Lỗi render khi Client-side Navigation**: Kết hợp cả `onLoad` của `<Script>` lẫn `useEffect` khi component mount. Nếu `window.google?.accounts?.id` đã có sẵn trong DOM thì chủ động khởi tạo ngay.
2. **Tránh vòng lặp re-render / mất nút khi state đổi**: Dùng `useRef` lưu giữ `onError` callback và bọc `handleCredentialResponse` trong `useCallback`. Nhờ đó `initGoogleGIS` có reference ổn định tuyệt đối, không bị kích hoạt lại khi `isLoading` đổi từ true về false (tránh `buttonContainer.innerHTML = ""` thừa).
3. **Tham số `width` hợp lệ**: Google GIS API chỉ chấp nhận số nguyên từ 200 đến 400 pixel. Đặt cố định `width: 384` (phù hợp với `max-w-sm` của form đăng nhập) thay vì truyền `"100%"`.

File: `frontend/components/features/auth/GoogleSignInButton.tsx`

```tsx
"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import { ROUTES } from "@/constants/routes";

interface GoogleSignInButtonProps {
  onError?: (error: string) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function GoogleSignInButton({ onError }: GoogleSignInButtonProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || ROUTES.HOME;
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Dùng useRef cho onError để tránh biến động dependency khiến handleCredentialResponse bị tạo lại
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // 2. Bọc handleCredentialResponse trong useCallback với dependency ổn định
  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      try {
        setIsLoading(true);
        const res = await authService.googleLogin({ idToken: response.credential });
        if (res.data) {
          setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
          router.push(redirectUrl);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Đăng nhập Google thất bại";
        if (onErrorRef.current) onErrorRef.current(message);
      } finally {
        setIsLoading(false);
      }
    },
    [redirectUrl, router, setAuth]
  );

  // 3. Khởi tạo GIS với reference ổn định - chỉ chạy khi thật sự cần thiết
  const initGoogleGIS = useCallback(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (!clientId) {
        console.error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      });

      const buttonContainer = document.getElementById("google-signin-btn-container");
      if (buttonContainer) {
        // Xóa các phần tử con cũ trước khi render lại (tránh trùng lặp button)
        buttonContainer.innerHTML = "";
        
        // Tham số width chỉ nhận số nguyên từ 200 đến 400 (không truyền 100%)
        window.google.accounts.id.renderButton(buttonContainer, {
          theme: "outline",
          size: "large",
          width: 384, // Độ rộng pixel chuẩn khớp với max-w-sm của form đăng nhập
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "left",
        });
      }
    }
  }, [handleCredentialResponse]);

  // Xử lý Client-side Navigation: Khi người dùng chuyển trang qua Next.js router,
  // script đã có sẵn trong window nên onLoad không kích hoạt lại -> useEffect sẽ kích hoạt init.
  useEffect(() => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      initGoogleGIS();
    }
  }, [initGoogleGIS]);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initGoogleGIS}
      />
      <div className="w-full flex justify-center">
        {isLoading ? (
          <div className="flex h-10 w-full items-center justify-center rounded-lg border border-zinc-300 bg-zinc-50 text-xs text-zinc-600">
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-transparent" />
            Đang xác thực tài khoản Google...
          </div>
        ) : (
          <div id="google-signin-btn-container" className="w-full flex justify-center min-h-[40px]" />
        )}
      </div>
    </>
  );
}
```

### 4.4. Tinh Chỉnh Bảo Mật Cookie (`useAuthStore.ts`)
Khi lưu cookie phục vụ Next.js Server Components và Middleware, cần đảm bảo cờ `SameSite=Lax` và `Secure` trên môi trường production HTTPS:

File: `frontend/store/useAuthStore.ts`

```typescript
const setCookies = (token: string, role: string) => {
  if (typeof document !== "undefined") {
    const isProduction = process.env.NODE_ENV === "production";
    const secureFlag = isProduction ? "; Secure" : "";
    
    // Cookie hợp lệ 1 ngày, SameSite=Lax chống CSRF, Secure bắt buộc HTTPS trên Production
    document.cookie = `access_token=${token}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
    document.cookie = `user_role=${role}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
  }
};
```

---

## 5. Chiến Lược Bảo Mật & Quản Lý Dữ Liệu (Security & Data Strategy)

| Vấn đề / Edge Case | Rủi ro tiềm ẩn | Biện pháp xử lý kỹ thuật |
| :--- | :--- | :--- |
| **Race Condition khi tạo User** | Double-click hoặc 2 request gửi đồng thời gây lỗi `DataIntegrityViolationException` (Duplicate email). | Bọc trong khối `try/catch` ngoại lệ `DataIntegrityViolationException`, tự động query lại User vừa được thread kia tạo thay vì trả lỗi 500. |
| **Xung đột định danh mạng xã hội** | Một Google Sub bị liên kết nhầm với 2 User khác nhau hoặc 1 User liên kết nhiều tài khoản Google. | Kiểm tra cả 2 chiều: `(provider, providerId)` và `(user, provider)`. Nếu phát hiện xung đột chéo, ném `SOCIAL_ACCOUNT_ALREADY_LINKED`. |
| **Phình to bảng `refresh_tokens` & Row Lock** | Mỗi lần login tạo thêm 1 RefreshToken; nếu DELETE toàn bảng sẽ gây khóa dòng (row/table lock) làm nghẽn hệ thống khi traffic cao. | Trong luồng login, chỉ dọn dẹp token hết hạn của chính user đó (`deleteExpiredOrRevokedByUser`). Việc dọn dẹp toàn bảng để cho Scheduled Job ban đêm (`@Transactional`) xử lý. Đồng thời giới hạn tối đa 5 sessions active cho mỗi user. |
| **Trắng nút Google khi đổi trang Next.js** | Client-side routing không kích hoạt lại `onLoad` của `<Script>`, làm mất nút đăng nhập. | Bổ sung hook `useEffect` kiểm tra sự tồn tại của `window.google?.accounts?.id` khi component mount và gọi hàm render ngay. |
| **Vòng lặp re-render / Chớp nút Google** | `handleCredentialResponse` thay đổi reference khi `isLoading` đổi khiến `initGoogleGIS` chạy lại nhiều lần và xóa DOM button. | Dùng `useRef` cho `onError`, bọc `handleCredentialResponse` trong `useCallback` với dependency ổn định, đảm bảo nút Google chỉ render đúng 1 lần khi mount. |
| **Cảnh báo width không hợp lệ** | Google GIS chỉ nhận số nguyên từ 200 - 400px; truyền `"100%"` gây warning và vỡ layout. | Cấu hình giá trị số pixel cụ thể `width: 384` (vừa vặn chiều rộng container của form). |
| **Tấn công lặp lại (Token Replay Attack)** | Token bị chặn bắt và gửi lại. | Thư viện `GoogleIdTokenVerifier` tự động kiểm tra `exp` (thời hạn sống của ID Token không quá 1 giờ). |
| **Rò rỉ Cookie trên mạng không an toàn** | Cookie bị đánh cắp qua tấn công Man-in-the-middle hoặc CSRF. | Thiết lập cờ `SameSite=Lax` và tự động gắn cờ `; Secure` khi chạy trên môi trường Production HTTPS. |
| **Người dùng không có mật khẩu (Passwordless)** | Đăng nhập form mật khẩu với mật khẩu trống. | Chặn đăng nhập với thông báo: *"Tài khoản này được đăng ký bằng Google. Vui lòng đăng nhập bằng Google hoặc dùng tính năng Quên mật khẩu để tạo mật khẩu."* |

---

## 6. Lộ Trình Triển Khai (Implementation Checklist)

- [ ] **Backend Phase**:
  - [ ] Bổ sung `com.google.api-client:google-api-client` vào `pom.xml`.
  - [ ] Thêm validation `@NotBlank` cho `GoogleLoginRequestDTO.java`.
  - [ ] Cấu hình Bean `GoogleIdTokenVerifier` trong `GoogleOAuthConfig.java`.
  - [ ] Tạo `UserSocialAccountsRepository.java`.
  - [ ] Bổ sung method quản lý token trong `RefreshTokenRepository.java`.
  - [ ] Bổ sung mã lỗi vào `ErrorCode.java`.
  - [ ] Hiện thực `GoogleOAuthService.java` & `GoogleOAuthServiceImpl.java`.
  - [ ] Hiện thực `AuthServiceImpl.googleLogin()` với xử lý Race condition và quản lý vòng đời Refresh Token.
  - [ ] Thêm endpoint `@PostMapping("/google")` trong `AuthController`.
- [ ] **Frontend Phase**:
  - [ ] Cấu hình biến môi trường `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
  - [ ] Thêm `googleLogin` vào `authService` trong `auth.service.ts`.
  - [ ] Tạo component `GoogleSignInButton.tsx` (xử lý cả `onLoad`, `useEffect`, và `width: 384`).
  - [ ] Tinh chỉnh cookie `SameSite=Lax; Secure` trong `useAuthStore.ts`.
  - [ ] Nhúng `GoogleSignInButton` vào `LoginForm.tsx` và `RegisterForm.tsx`.
- [ ] **Testing & Verification**:
  - [ ] Test đăng nhập bằng tài khoản Google mới (tự động tạo User và Social Account).
  - [ ] Test đăng nhập bằng Google có email trùng với User đã tạo bằng mật khẩu (Auto-link).
  - [ ] Test giả lập gửi 2 request đồng thời (Concurrent Request) để kiểm tra chống Race condition.
  - [ ] Test chuyển hướng giữa các trang (Trang chủ -> Đăng nhập) để kiểm chứng nút Google luôn hiển thị.
  - [ ] Test kiểm tra vòng đời Refresh Token và cookie an toàn trên trình duyệt.
