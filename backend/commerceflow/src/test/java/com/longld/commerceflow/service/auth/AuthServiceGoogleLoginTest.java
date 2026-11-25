package com.longld.commerceflow.service.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.longld.commerceflow.dto.auth.request.GoogleLoginRequestDTO;
import com.longld.commerceflow.dto.auth.response.AuthResponseDTO;
import com.longld.commerceflow.entity.auth.RefreshToken;
import com.longld.commerceflow.entity.user.Role;
import com.longld.commerceflow.entity.user.SocialProvider;
import com.longld.commerceflow.entity.user.User;
import com.longld.commerceflow.entity.user.UserSocialAccounts;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.repository.auth.OtpVerificationRepository;
import com.longld.commerceflow.repository.auth.RefreshTokenRepository;
import com.longld.commerceflow.repository.user.UserRepository;
import com.longld.commerceflow.repository.user.UserSocialAccountsRepository;
import com.longld.commerceflow.security.CustomUserDetails;
import com.longld.commerceflow.security.JwtTokenProvider;
import com.longld.commerceflow.service.auth.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceGoogleLoginTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private OtpVerificationRepository otpRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtTokenProvider jwtTokenProvider;
    @Mock
    private GoogleOAuthService googleOAuthService;
    @Mock
    private UserSocialAccountsRepository userSocialAccountsRepository;

    @InjectMocks
    private AuthServiceImpl authService;

    private GoogleIdToken.Payload payload;
    private GoogleLoginRequestDTO request;

    @BeforeEach
    void setUp() {
        payload = new GoogleIdToken.Payload();
        payload.setEmail("user@gmail.com");
        payload.setEmailVerified(true);
        payload.setSubject("google-sub-123");
        payload.set("name", "Google User");
        payload.set("picture", "https://avatar.google.com/pic.jpg");

        request = new GoogleLoginRequestDTO("valid-id-token");
    }

    private void mockTokenGeneration() {
        when(jwtTokenProvider.generateAccessToken(any(CustomUserDetails.class))).thenReturn("access-jwt-token");
        when(jwtTokenProvider.generateRefreshToken(anyString())).thenReturn("refresh-jwt-token");
        when(jwtTokenProvider.getRefreshTokenExpiration()).thenReturn(604800000L);
        when(jwtTokenProvider.getAccessTokenExpiration()).thenReturn(900000L);
    }

    @Test
    @DisplayName("googleLogin creates new user, links social account and returns JWT for new user")
    void googleLogin_NewUser_Success() {
        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com")).thenReturn(Optional.empty());

        User savedUser = User.builder()
                .id(1L)
                .email("user@gmail.com")
                .fullName("Google User")
                .avatarUrl("https://avatar.google.com/pic.jpg")
                .passwordHash(null)
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, "google-sub-123"))
                .thenReturn(Optional.empty());
        when(userSocialAccountsRepository.findByUserAndProvider(savedUser, SocialProvider.GOOGLE))
                .thenReturn(Optional.empty());
        when(refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(savedUser))
                .thenReturn(Collections.emptyList());
        mockTokenGeneration();

        AuthResponseDTO response = authService.googleLogin(request);

        assertThat(response).isNotNull();
        assertThat(response.getAccessToken()).isEqualTo("access-jwt-token");
        assertThat(response.getRefreshToken()).isEqualTo("refresh-jwt-token");
        assertThat(response.getUser().getEmail()).isEqualTo("user@gmail.com");
        assertThat(response.getUser().getRole()).isEqualTo("CUSTOMER");

        ArgumentCaptor<UserSocialAccounts> socialCaptor = ArgumentCaptor.forClass(UserSocialAccounts.class);
        verify(userSocialAccountsRepository).save(socialCaptor.capture());
        assertThat(socialCaptor.getValue().getProvider()).isEqualTo(SocialProvider.GOOGLE);
        assertThat(socialCaptor.getValue().getProviderId()).isEqualTo("google-sub-123");

        verify(refreshTokenRepository).save(any(RefreshToken.class));
    }

    @Test
    @DisplayName("googleLogin auto-links existing local user and preserves existing fullName")
    void googleLogin_ExistingLocalUser_AutoLinksSuccessfully() {
        User existingUser = User.builder()
                .id(10L)
                .email("user@gmail.com")
                .fullName("Local Custom Name")
                .avatarUrl(null)
                .passwordHash("encoded-local-password")
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();

        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com")).thenReturn(Optional.of(existingUser));
        when(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, "google-sub-123"))
                .thenReturn(Optional.empty());
        when(userSocialAccountsRepository.findByUserAndProvider(existingUser, SocialProvider.GOOGLE))
                .thenReturn(Optional.empty());
        when(refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(existingUser))
                .thenReturn(Collections.emptyList());
        mockTokenGeneration();

        AuthResponseDTO response = authService.googleLogin(request);

        assertThat(response).isNotNull();
        assertThat(response.getUser().getFullName()).isEqualTo("Local Custom Name");
        assertThat(response.getUser().getAvatarUrl()).isEqualTo("https://avatar.google.com/pic.jpg");
        verify(userRepository).save(existingUser);
        verify(userSocialAccountsRepository).save(any(UserSocialAccounts.class));
    }

    @Test
    @DisplayName("googleLogin throws ACCOUNT_INACTIVE when user is disabled")
    void googleLogin_AccountInactive_ThrowsForbidden() {
        User disabledUser = User.builder()
                .id(2L)
                .email("user@gmail.com")
                .isActive(false)
                .build();

        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com")).thenReturn(Optional.of(disabledUser));

        assertThatThrownBy(() -> authService.googleLogin(request))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.ACCOUNT_INACTIVE);

        verify(refreshTokenRepository, never()).save(any());
    }

    @Test
    @DisplayName("googleLogin throws SOCIAL_ACCOUNT_ALREADY_LINKED when Google sub belongs to different user")
    void googleLogin_SocialSubLinkedToDifferentUser_ThrowsConflict() {
        User userA = User.builder().id(1L).email("user@gmail.com").isActive(true).fullName("User A").role(Role.CUSTOMER).build();
        User userB = User.builder().id(2L).email("other@gmail.com").isActive(true).build();

        UserSocialAccounts existingLink = UserSocialAccounts.builder()
                .id(100L)
                .user(userB)
                .provider(SocialProvider.GOOGLE)
                .providerId("google-sub-123")
                .build();

        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com")).thenReturn(Optional.of(userA));
        when(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, "google-sub-123"))
                .thenReturn(Optional.of(existingLink));

        assertThatThrownBy(() -> authService.googleLogin(request))
                .isInstanceOf(AppException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.SOCIAL_ACCOUNT_ALREADY_LINKED);
    }

    @Test
    @DisplayName("googleLogin handles concurrent DataIntegrityViolationException gracefully (Race condition)")
    void googleLogin_ConcurrentRequests_HandlesRaceCondition() {
        User raceCreatedUser = User.builder()
                .id(5L)
                .email("user@gmail.com")
                .fullName("Google User")
                .avatarUrl("https://avatar.google.com/pic.jpg")
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();

        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com"))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(raceCreatedUser));
        when(userRepository.save(any(User.class))).thenThrow(new DataIntegrityViolationException("Unique constraint email"));
        when(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, "google-sub-123"))
                .thenReturn(Optional.empty());
        when(userSocialAccountsRepository.findByUserAndProvider(raceCreatedUser, SocialProvider.GOOGLE))
                .thenReturn(Optional.empty());
        when(refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(raceCreatedUser))
                .thenReturn(Collections.emptyList());
        mockTokenGeneration();

        AuthResponseDTO response = authService.googleLogin(request);

        assertThat(response).isNotNull();
        assertThat(response.getUser().getId()).isEqualTo(5L);
        assertThat(response.getAccessToken()).isEqualTo("access-jwt-token");
    }

    @Test
    @DisplayName("googleLogin revokes oldest refresh tokens when active sessions exceed limit of 5")
    void googleLogin_LimitsActiveSessions() {
        User user = User.builder()
                .id(1L)
                .email("user@gmail.com")
                .fullName("Google User")
                .avatarUrl("https://avatar.google.com/pic.jpg")
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();

        List<RefreshToken> activeTokens = new ArrayList<>();
        for (int i = 1; i <= 5; i++) {
            activeTokens.add(RefreshToken.builder()
                    .id((long) i)
                    .user(user)
                    .token("old-token-" + i)
                    .revoked(false)
                    .expiryDate(LocalDateTime.now().plusDays(7))
                    .build());
        }

        when(googleOAuthService.verifyIdToken("valid-id-token")).thenReturn(payload);
        when(userRepository.findByEmail("user@gmail.com")).thenReturn(Optional.of(user));
        when(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, "google-sub-123"))
                .thenReturn(Optional.of(UserSocialAccounts.builder().user(user).provider(SocialProvider.GOOGLE).providerId("google-sub-123").build()));
        when(refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(user))
                .thenReturn(activeTokens);
        mockTokenGeneration();

        authService.googleLogin(request);

        verify(refreshTokenRepository).deleteExpiredOrRevokedByUser(eq(user), any(LocalDateTime.class));
        assertThat(activeTokens.get(0).getRevoked()).isTrue();
        assertThat(activeTokens.get(1).getRevoked()).isFalse();
        verify(refreshTokenRepository).save(activeTokens.get(0));
    }
}

