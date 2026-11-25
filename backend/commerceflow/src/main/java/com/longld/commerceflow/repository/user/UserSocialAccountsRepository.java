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

