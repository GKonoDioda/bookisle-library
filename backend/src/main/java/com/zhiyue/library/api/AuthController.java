package com.zhiyue.library.api;

import com.zhiyue.library.auth.AuthSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9._-]{3,32}$");

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    public AuthController(JdbcTemplate jdbc, PasswordEncoder passwordEncoder) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
    }

    public record LoginRequest(String username, String password, String role) {}
    public record RegisterRequest(String username, String password, String readerId, String contact) {}
    public record PasswordChangeRequest(String oldPassword, String newPassword) {}
    public record ProfileUpdateRequest(String displayName, String phone, String email, String qqNumber, String avatarImage) {}
    public record ReaderProfile(String username, String role, String readerId, String displayName,
                                String phone, String email, String qqNumber, String avatarImage, String readerType, String joinDate) {}
    public record AuthView(boolean authenticated, String username, String role, String displayName, String readerId) {}

    private record AccountRow(long id, String username, String passwordHash, String role,
                              String readerId, String displayName, boolean enabled) {}

    @PostMapping("/login")
    public AuthView login(@RequestBody LoginRequest input, HttpServletRequest request) {
        if (input == null || blank(input.username()) || blank(input.password()) || blank(input.role())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "请输入账号、密码并选择登录端");
        }
        String expectedRole = input.role().trim().toUpperCase();
        if (!List.of("ADMIN", "USER").contains(expectedRole)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "登录端类型不正确");
        }

        AccountRow account = jdbc.query(
                "SELECT a.id,a.username,a.password_hash,a.`role`,a.reader_id,a.enabled,COALESCE(r.name,a.display_name) AS display_name " +
                        "FROM auth_accounts a LEFT JOIN readers r ON r.id=a.reader_id WHERE a.username=? LIMIT 1",
                (rs, rowNum) -> new AccountRow(rs.getLong("id"), rs.getString("username"), rs.getString("password_hash"),
                        rs.getString("role"), rs.getString("reader_id"), rs.getString("display_name"), rs.getBoolean("enabled")),
                input.username().trim()).stream().findFirst().orElse(null);

        if (account == null || !account.enabled() || !passwordEncoder.matches(input.password(), account.passwordHash())
                || !expectedRole.equals(account.role())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "账号、密码或登录端不匹配");
        }

        // Avoid retaining a previous session when a browser switches accounts.
        HttpSession previous = request.getSession(false);
        if (previous != null) previous.invalidate();
        HttpSession session = request.getSession(true);
        session.setAttribute(AuthSession.ACCOUNT_ID, account.id());
        session.setAttribute(AuthSession.USERNAME, account.username());
        session.setAttribute(AuthSession.ROLE, account.role());
        session.setAttribute(AuthSession.READER_ID, account.readerId());
        session.setAttribute(AuthSession.DISPLAY_NAME, account.displayName());
        session.setMaxInactiveInterval(30 * 60);
        return view(session);
    }

    /** Reader accounts can be registered against an existing library reader ID. */
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthView register(@RequestBody RegisterRequest input, HttpServletRequest request) {
        if (input == null || blank(input.username()) || blank(input.password()) || blank(input.readerId()) || blank(input.contact())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "请填写账号、密码、读者编号和登记联系方式");
        }
        String username = input.username().trim();
        String readerId = input.readerId().trim();
        validateUsername(username);
        validatePassword(input.password());

        record ReaderRegistrationData(String name, String phone, String email) {}
        ReaderRegistrationData reader = jdbc.query("SELECT name,phone,email FROM readers WHERE id=?",
                (rs, rowNum) -> new ReaderRegistrationData(rs.getString("name"), rs.getString("phone"), rs.getString("email")), readerId)
                .stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "读者编号不存在，请联系管理员先登记读者信息"));
        String contact = input.contact().trim();
        if (!(contact.equalsIgnoreCase(nullToEmpty(reader.email())) || contact.equals(nullToEmpty(reader.phone()))) || contact.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "登记联系方式与读者档案不匹配");
        }
        String displayName = reader.name();
        Integer linked = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE reader_id=?", Integer.class, readerId);
        if (linked != null && linked > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "该读者编号已经绑定登录账号，请直接登录");
        }
        try {
            jdbc.update("INSERT INTO auth_accounts(username,password_hash,`role`,reader_id,display_name,enabled) VALUES(?,?,'USER',?,?,1)",
                    username, passwordEncoder.encode(input.password()), readerId, displayName);
        } catch (DuplicateKeyException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "账号名已存在，换一个账号名试试");
        }

        // Register the account and sign it in immediately.
        HttpSession previous = request.getSession(false);
        if (previous != null) previous.invalidate();
        HttpSession session = request.getSession(true);
        Long accountId = jdbc.queryForObject("SELECT id FROM auth_accounts WHERE username=?", Long.class, username);
        session.setAttribute(AuthSession.ACCOUNT_ID, accountId);
        session.setAttribute(AuthSession.USERNAME, username);
        session.setAttribute(AuthSession.ROLE, "USER");
        session.setAttribute(AuthSession.READER_ID, readerId);
        session.setAttribute(AuthSession.DISPLAY_NAME, displayName);
        session.setMaxInactiveInterval(30 * 60);
        return view(session);
    }

    @GetMapping("/me")
    public AuthView me(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute(AuthSession.USERNAME) == null) {
            return new AuthView(false, null, null, null, null);
        }
        return view(session);
    }

    @GetMapping("/profile")
    public ReaderProfile profile(HttpServletRequest request) {
        HttpSession session = requireReaderSession(request);
        String readerId = (String) session.getAttribute(AuthSession.READER_ID);
        if (blank(readerId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案，请联系管理员处理");
        }
        String username = (String) session.getAttribute(AuthSession.USERNAME);
        return jdbc.query("SELECT a.username,a.`role`,r.id AS reader_id,r.name AS display_name,r.phone,r.email,r.qq_number,r.avatar_image,r.type AS reader_type,DATE_FORMAT(r.join_date,'%Y-%m-%d') AS join_date " +
                        "FROM readers r JOIN auth_accounts a ON a.reader_id=r.id WHERE r.id=? AND a.username=? LIMIT 1",
                (rs, rowNum) -> new ReaderProfile(rs.getString("username"), rs.getString("role"), rs.getString("reader_id"),
                        rs.getString("display_name"), rs.getString("phone"), rs.getString("email"), rs.getString("qq_number"), rs.getString("avatar_image"), rs.getString("reader_type"), rs.getString("join_date")),
                readerId, username).stream().findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "未找到对应的读者档案"));
    }

    @PutMapping("/profile")
    public Map<String, Object> updateProfile(@RequestBody ProfileUpdateRequest input, HttpServletRequest request) {
        HttpSession session = requireReaderSession(request);
        String readerId = (String) session.getAttribute(AuthSession.READER_ID);
        String username = (String) session.getAttribute(AuthSession.USERNAME);
        if (blank(readerId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "当前账号未绑定读者档案，请联系管理员处理");
        }
        if (input == null || blank(input.displayName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "姓名不能为空");
        }
        String displayName = input.displayName().trim();
        String phone = nullToEmpty(input.phone()).trim();
        String email = nullToEmpty(input.email()).trim();
        String qqNumber = nullToEmpty(input.qqNumber()).trim();
        String avatarImage = nullToEmpty(input.avatarImage()).trim();
        if (displayName.length() > 80 || phone.length() > 40 || email.length() > 120 || qqNumber.length() > 20) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "姓名、电话、邮箱或 QQ 号长度超出限制");
        }
        if (!phone.isEmpty() && !phone.matches("^[0-9+()\\s-]{6,40}$")) {
            // Older reader records can contain a masked number. Keep it when the reader edits other fields.
            boolean unchanged = jdbc.query("SELECT phone FROM readers WHERE id=?",
                    (rs, rowNum) -> nullToEmpty(rs.getString("phone")).trim(), readerId).contains(phone);
            if (!unchanged) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "手机号格式不正确");
            }
        }
        if (!qqNumber.isEmpty() && !qqNumber.matches("^[1-9][0-9]{4,19}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "QQ 号格式不正确，请输入 5–20 位数字");
        }
        if (!avatarImage.isEmpty()) {
            if (avatarImage.length() > 2_800_000 || !avatarImage.matches("^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\\r\\n]+$")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "头像格式不正确或图片过大，请使用 PNG、JPG、WEBP 或 GIF，大小不超过 2 MB");
            }
            try {
                String encoded = avatarImage.substring(avatarImage.indexOf(',') + 1);
                if (Base64.getDecoder().decode(encoded).length > 2 * 1024 * 1024) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "头像图片不能超过 2 MB");
                }
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "头像图片数据无效");
            }
        }
        if (!email.isEmpty() && !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "邮箱格式不正确");
        }
        jdbc.update("UPDATE readers SET name=?,phone=?,email=?,qq_number=?,avatar_image=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", displayName,
                phone.isEmpty() ? null : phone, email.isEmpty() ? null : email, qqNumber.isEmpty() ? null : qqNumber, avatarImage.isEmpty() ? null : avatarImage, readerId);
        jdbc.update("UPDATE auth_accounts SET display_name=?,updated_at=CURRENT_TIMESTAMP WHERE username=? AND reader_id=?", displayName, username, readerId);
        session.setAttribute(AuthSession.DISPLAY_NAME, displayName);
        return Map.of("updated", true, "message", "个人资料保存成功");
    }

    private HttpSession requireReaderSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute(AuthSession.USERNAME) == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "登录已失效，请重新登录");
        }
        if (!"USER".equals(session.getAttribute(AuthSession.ROLE))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "只有读者账号可以访问个人资料");
        }
        return session;
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        return Map.of("loggedOut", true);
    }

    @PostMapping("/change-password")
    public Map<String, Object> changePassword(@RequestBody PasswordChangeRequest input, HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute(AuthSession.USERNAME) == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "登录已失效，请重新登录");
        }
        if (input == null || blank(input.oldPassword()) || blank(input.newPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "请输入旧密码和新密码");
        }
        validatePassword(input.newPassword());
        String username = (String) session.getAttribute(AuthSession.USERNAME);
        String oldHash = jdbc.queryForObject("SELECT password_hash FROM auth_accounts WHERE username=? AND enabled=1", String.class, username);
        if (!passwordEncoder.matches(input.oldPassword(), oldHash)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "旧密码不正确");
        }
        jdbc.update("UPDATE auth_accounts SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE username=?",
                passwordEncoder.encode(input.newPassword()), username);
        return Map.of("changed", true, "message", "密码修改成功");
    }

    private AuthView view(HttpSession session) {
        return new AuthView(true,
                (String) session.getAttribute(AuthSession.USERNAME),
                (String) session.getAttribute(AuthSession.ROLE),
                (String) session.getAttribute(AuthSession.DISPLAY_NAME),
                (String) session.getAttribute(AuthSession.READER_ID));
    }

    private void validateUsername(String username) {
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "账号长度为 3–32 位，只能使用字母、数字、点、下划线和连字符");
        }
    }

    private void validatePassword(String password) {
        int bytes = password.getBytes(StandardCharsets.UTF_8).length;
        if (password.length() < 8 || password.length() > 64 || bytes > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "密码需为 8–64 个字符，且 UTF-8 长度不能超过 72 字节");
        }
    }

    private static String nullToEmpty(String value) { return value == null ? "" : value; }

    private static boolean blank(String value) {
        return value == null || value.isBlank();
    }
}
