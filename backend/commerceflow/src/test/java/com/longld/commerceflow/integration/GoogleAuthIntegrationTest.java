package com.longld.commerceflow.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.longld.commerceflow.dto.auth.request.GoogleLoginRequestDTO;
import com.longld.commerceflow.entity.auth.RefreshToken;
import com.longld.commerceflow.entity.user.Role;
import com.longld.commerceflow.entity.user.SocialProvider;
import com.longld.commerceflow.entity.user.User;
import com.longld.commerceflow.entity.user.UserSocialAccounts;
import com.longld.commerceflow.repository.auth.RefreshTokenRepository;
import com.longld.commerceflow.repository.user.UserRepository;
import com.longld.commerceflow.repository.user.UserSocialAccountsRepository;
import com.longld.commerceflow.service.auth.GoogleOAuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GoogleAuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSocialAccountsRepository userSocialAccountsRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private GoogleOAuthService googleOAuthService;

    private static final String TEST_EMAIL = "it.google.user@gmail.com";
    private static final String TEST_SUB = "google-sub-it-999";

    @BeforeEach
    void cleanUpTestData() {
        userRepository.findByEmail(TEST_EMAIL).ifPresent(user -> {
            refreshTokenRepository.deleteByUser(user);
            userRepository.delete(user);
        });
    }

    private GoogleIdToken.Payload createPayload(String email, String sub, String name, String picture) {
        GoogleIdToken.Payload payload = new GoogleIdToken.Payload();
        payload.setEmail(email);
        payload.setEmailVerified(true);
        payload.setSubject(sub);
        payload.set("name", name);
        payload.set("picture", picture);
        return payload;
    }

    @Test
    @DisplayName("IT-01: First-time Google login creates User, UserSocialAccounts and RefreshToken")
    void it01_firstTimeGoogleLogin_createsUserSocialAccountAndRefreshToken() throws Exception {
        when(googleOAuthService.verifyIdToken("token-new-user"))
                .thenReturn(createPayload(TEST_EMAIL, TEST_SUB, "IT Google User", "https://pic.test/avatar.jpg"));

        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("token-new-user");

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.refreshToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.email").value(TEST_EMAIL))
                .andExpect(jsonPath("$.data.user.role").value("CUSTOMER"));

        Optional<User> savedUserOpt = userRepository.findByEmail(TEST_EMAIL);
        assertThat(savedUserOpt).isPresent();
        User savedUser = savedUserOpt.get();
        assertThat(savedUser.getPasswordHash()).isNull();
        assertThat(savedUser.getRole()).isEqualTo(Role.CUSTOMER);

        Optional<UserSocialAccounts> socialOpt = userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, TEST_SUB);
        assertThat(socialOpt).isPresent();
        assertThat(socialOpt.get().getUser().getId()).isEqualTo(savedUser.getId());

        List<RefreshToken> tokens = refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(savedUser);
        assertThat(tokens).hasSize(1);
    }

    @Test
    @DisplayName("IT-01: Existing Local User auto-links Google account without losing passwordHash")
    void it01_existingLocalUser_autoLinksGoogleAndPreservesPassword() throws Exception {
        String encodedPass = passwordEncoder.encode("LocalSecret@123");
        User localUser = User.builder()
                .email(TEST_EMAIL)
                .fullName("Local Registered User")
                .passwordHash(encodedPass)
                .role(Role.CUSTOMER)
                .isActive(true)
                .build();
        userRepository.save(localUser);

        when(googleOAuthService.verifyIdToken("token-auto-link"))
                .thenReturn(createPayload(TEST_EMAIL, TEST_SUB, "Google Display Name", "https://pic.test/google.jpg"));

        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("token-auto-link");

        mockMvc.perform(post("/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.user.fullName").value("Local Registered User"))
                .andExpect(jsonPath("$.data.user.avatarUrl").value("https://pic.test/google.jpg"));

        User updatedUser = userRepository.findByEmail(TEST_EMAIL).orElseThrow();
        assertThat(updatedUser.getPasswordHash()).isEqualTo(encodedPass);

        Optional<UserSocialAccounts> socialOpt = userSocialAccountsRepository.findByUserAndProvider(updatedUser, SocialProvider.GOOGLE);
        assertThat(socialOpt).isPresent();
        assertThat(socialOpt.get().getProviderId()).isEqualTo(TEST_SUB);
    }

    @Test
    @DisplayName("IT-02: Concurrent Google logins for a new user handle race condition gracefully")
    void it02_concurrentGoogleLogins_handlesRaceConditionGracefully() throws Exception {
        when(googleOAuthService.verifyIdToken("token-race"))
                .thenReturn(createPayload(TEST_EMAIL, TEST_SUB, "Concurrent User", "https://pic.test/race.jpg"));

        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("token-race");
        String requestBody = objectMapper.writeValueAsString(request);

        int threadCount = 2;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch readyLatch = new CountDownLatch(threadCount);
        CountDownLatch startLatch = new CountDownLatch(1);

        Callable<MvcResult> task = () -> {
            readyLatch.countDown();
            startLatch.await();
            return mockMvc.perform(post("/auth/google")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andReturn();
        };

        List<Future<MvcResult>> futures = new ArrayList<>();
        for (int i = 0; i < threadCount; i++) {
            futures.add(executor.submit(task));
        }

        readyLatch.await();
        startLatch.countDown();

        for (Future<MvcResult> future : futures) {
            MvcResult result = future.get();
            assertThat(result.getResponse().getStatus()).isEqualTo(200);
        }
        executor.shutdown();

        User user = userRepository.findByEmail(TEST_EMAIL).orElseThrow();
        assertThat(userSocialAccountsRepository.findByProviderAndProviderId(SocialProvider.GOOGLE, TEST_SUB)).isPresent();
        assertThat(user.getEmail()).isEqualTo(TEST_EMAIL);
    }

    @Test
    @DisplayName("IT-02: Logging in 6 times limits active refresh tokens to max 5 and revokes oldest")
    void it02_sessionOverflow_limitsActiveRefreshTokensToFive() throws Exception {
        when(googleOAuthService.verifyIdToken("token-overflow"))
                .thenReturn(createPayload(TEST_EMAIL, TEST_SUB, "Session User", "https://pic.test/session.jpg"));

        GoogleLoginRequestDTO request = new GoogleLoginRequestDTO("token-overflow");
        String requestBody = objectMapper.writeValueAsString(request);

        for (int i = 0; i < 6; i++) {
            mockMvc.perform(post("/auth/google")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk());
        }

        User user = userRepository.findByEmail(TEST_EMAIL).orElseThrow();
        List<RefreshToken> activeTokens = refreshTokenRepository.findAllByUserAndRevokedFalseOrderByCreatedAtAsc(user);
        assertThat(activeTokens).hasSize(5);
    }
}

