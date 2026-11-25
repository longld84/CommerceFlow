package com.longld.commerceflow.service.auth;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;

public interface GoogleOAuthService {

    /**
     * Xác thực tính hợp lệ của Google ID Token (chữ ký, aud, iss, exp, email_verified).
     *
     * @param idTokenString chuỗi ID Token (JWT) do Google cấp
     * @return GoogleIdToken.Payload chứa thông tin người dùng (email, sub, name, picture)
     */
    GoogleIdToken.Payload verifyIdToken(String idTokenString);
}
