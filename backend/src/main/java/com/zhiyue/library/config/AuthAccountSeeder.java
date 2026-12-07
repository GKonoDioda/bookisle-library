package com.zhiyue.library.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AuthAccountSeeder {
    @Bean
    @Order(2)
    ApplicationRunner seedLoginAccounts(
            JdbcTemplate jdbc,
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.admin-username:admin}") String adminUsername,
            @Value("${app.auth.admin-password:Admin@123456}") String adminPassword,
            @Value("${app.auth.demo-user-username:reader}") String demoUserUsername,
            @Value("${app.auth.demo-user-password:Reader@123456}") String demoUserPassword,
            @Value("${app.auth.demo-reader-id:RD2024001}") String demoReaderId) {
        return args -> {
            Integer adminCount = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE `role`='ADMIN'", Integer.class);
            if (adminCount != null && adminCount == 0 && !usernameExists(jdbc, adminUsername)) {
                jdbc.update("INSERT INTO auth_accounts(username,password_hash,`role`,reader_id,display_name,enabled) VALUES(?,?, 'ADMIN',NULL, '系统管理员',1)",
                        adminUsername, passwordEncoder.encode(adminPassword));
            }

            Integer readerExists = jdbc.queryForObject("SELECT COUNT(*) FROM readers WHERE id=?", Integer.class, demoReaderId);
            if (readerExists != null && readerExists > 0) {
                String readerName = jdbc.queryForObject("SELECT name FROM readers WHERE id=?", String.class, demoReaderId);
                // Repair an existing demo reader account created by an older build that had no reader binding.
                Integer demoAccountCount = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE username=? AND `role`='USER'", Integer.class, demoUserUsername);
                if (demoAccountCount != null && demoAccountCount > 0) {
                    Integer currentBinding = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE username=? AND `role`='USER' AND reader_id=?", Integer.class, demoUserUsername, demoReaderId);
                    Integer conflictingBinding = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE reader_id=? AND username<>?", Integer.class, demoReaderId, demoUserUsername);
                    if ((currentBinding == null || currentBinding == 0) && (conflictingBinding == null || conflictingBinding == 0)) {
                        jdbc.update("UPDATE auth_accounts SET reader_id=?,display_name=COALESCE(NULLIF(display_name,''),?) WHERE username=? AND `role`='USER' AND reader_id IS NULL",
                                demoReaderId, readerName, demoUserUsername);
                    }
                } else {
                    Integer linkedCount = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE reader_id=?", Integer.class, demoReaderId);
                    if (linkedCount == null || linkedCount == 0) {
                        try {
                            jdbc.update("INSERT INTO auth_accounts(username,password_hash,`role`,reader_id,display_name,enabled) VALUES(?,?, 'USER',?,?,1)",
                                    demoUserUsername, passwordEncoder.encode(demoUserPassword), demoReaderId, readerName);
                        } catch (DuplicateKeyException ignored) {
                            // Another application instance may have initialized the same demo account concurrently.
                        }
                    }
                }
            }
        };
    }

    private boolean usernameExists(JdbcTemplate jdbc, String username) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM auth_accounts WHERE username=?", Integer.class, username);
        return count != null && count > 0;
    }
}
