package com.zhiyue.library.auth;

import jakarta.servlet.http.HttpSession;

/** Session attribute names and role helpers shared by the authentication API and interceptor. */
public final class AuthSession {
    public static final String ACCOUNT_ID = "AUTH_ACCOUNT_ID";
    public static final String USERNAME = "AUTH_USERNAME";
    public static final String ROLE = "AUTH_ROLE";
    public static final String READER_ID = "AUTH_READER_ID";
    public static final String DISPLAY_NAME = "AUTH_DISPLAY_NAME";

    private AuthSession() {}

    public static String role(HttpSession session) {
        return session == null ? null : (String) session.getAttribute(ROLE);
    }

    public static String readerId(HttpSession session) {
        return session == null ? null : (String) session.getAttribute(READER_ID);
    }

    public static boolean isAdmin(HttpSession session) {
        return "ADMIN".equals(role(session));
    }
}
