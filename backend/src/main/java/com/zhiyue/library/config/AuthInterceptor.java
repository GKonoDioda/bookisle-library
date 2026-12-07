package com.zhiyue.library.config;

import com.zhiyue.library.auth.AuthSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuthInterceptor implements HandlerInterceptor {
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        String method = request.getMethod();

        if (HttpMethod.OPTIONS.matches(method)) return true;
        if (path.equals("/api/health") && HttpMethod.GET.matches(method)) return true;
        if (path.equals("/api/auth/login") && HttpMethod.POST.matches(method)) return true;
        if (path.equals("/api/auth/register") && HttpMethod.POST.matches(method)) return true;
        if (path.equals("/api/auth/me") && HttpMethod.GET.matches(method)) return true;
        if (path.equals("/api/auth/logout") && HttpMethod.POST.matches(method)) return true;

        if (!path.startsWith("/api/")) return true;

        HttpSession session = request.getSession(false);
        String username = session == null ? null : (String) session.getAttribute(AuthSession.USERNAME);
        String role = AuthSession.role(session);
        if (username == null || role == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "请先登录后再访问");
        }

        // Privacy boundary: a reader can only read/update their own profile through
        // /api/auth/profile (the controller resolves the reader ID from the session).
        // There is deliberately no reader-facing endpoint that accepts another reader ID.
        if (path.equals("/api/auth/profile")) {
            if ("USER".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "个人资料页面仅供读者本人使用");
        }

        // Full reader records contain phone, email, QQ and avatar data: administrators only.
        // Readers must not access the reader directory or its detail/edit endpoints.
        if (path.equals("/api/readers") || path.startsWith("/api/readers/")) {
            if ("ADMIN".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "仅管理员可以查看或管理全部读者资料");
        }

        // Changing the current account's password is available to both roles.
        if (path.equals("/api/auth/change-password") && HttpMethod.POST.matches(method)) return true;

        // User-side data endpoints are strictly scoped to the signed-in reader by the controller.
        if (path.startsWith("/api/my/")) {
            if ("USER".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "该功能仅供读者账号使用");
        }

        // Community features: readers can view scores/discuss/rate; admins can review and moderate posts.
        if (path.equals("/api/feedback") && HttpMethod.POST.matches(method)) return true;
        if (path.equals("/api/community/ratings") && HttpMethod.GET.matches(method)) {
            if ("USER".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "该评分列表仅供读者端使用");
        }
        if (path.startsWith("/api/community/books/")) {
            if ("USER".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "书籍讨论和评分仅供读者使用");
        }
        if (path.startsWith("/api/community/discussions/") && HttpMethod.DELETE.matches(method)) {
            if ("USER".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "仅读者可以删除自己的书友观点");
        }
        if (path.equals("/api/admin/feedback") || path.startsWith("/api/admin/feedback/")) {
            if ("ADMIN".equals(role)) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "仅管理员可以查看和处理用户反馈");
        }

        // Readers need to browse catalogue and query seat availability.
        if (path.equals("/api/books") && HttpMethod.GET.matches(method)) return true;
        if (path.equals("/api/seats/availability") && HttpMethod.GET.matches(method)) return true;

        // Reservation creation/cancellation is shared, with ownership checked in the controller.
        if (path.equals("/api/reservations") || path.startsWith("/api/reservations/")) {
            if ("ADMIN".equals(role)) return true;
            if ("USER".equals(role)
                    && (HttpMethod.POST.matches(method) || HttpMethod.DELETE.matches(method))) return true;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "无权查看或操作其他读者的预约");
        }

        if ("ADMIN".equals(role)) return true;
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "此功能仅供管理员使用");
    }
}
