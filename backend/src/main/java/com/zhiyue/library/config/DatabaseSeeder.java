package com.zhiyue.library.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.core.annotation.Order;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Configuration
public class DatabaseSeeder {
    private static final DateTimeFormatter FMT = DateTimeFormatter.ISO_LOCAL_DATE;

    @Bean
    @Order(1)
    ApplicationRunner seedDatabase(JdbcTemplate jdbc) {
        return args -> seedIfEmpty(jdbc);
    }

    @Transactional
    public void seedIfEmpty(JdbcTemplate jdbc) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM books", Integer.class);
        if (count != null && count > 0) return;

        Object[][] books = {
            {"BK1001", "人类简史：从动物到上帝", "尤瓦尔·赫拉利", "历史文化", "9787508647357", 8, 7, "🌍", "#d8e6db"},
            {"BK1002", "设计中的设计", "原研哉", "艺术设计", "9787805019212", 6, 5, "🎨", "#f3e1c7"},
            {"BK1003", "深入理解计算机系统", "Randal E. Bryant", "计算机", "9787111544937", 12, 11, "💻", "#dce5f8"},
            {"BK1004", "百年孤独", "加西亚·马尔克斯", "文学小说", "9787544253994", 10, 9, "📖", "#f0dadd"},
            {"BK1005", "原则", "瑞·达利欧", "经济管理", "9787508684031", 7, 7, "📈", "#e5dfef"},
            {"BK1006", "万历十五年", "黄仁宇", "历史文化", "9787108009821", 9, 8, "🏮", "#f0dfcc"},
            {"BK1007", "算法导论", "Thomas H. Cormen", "计算机", "9787111407010", 5, 5, "🧩", "#d7e8e8"},
            {"BK1008", "活着", "余华", "文学小说", "9787506365437", 10, 9, "🌱", "#dfebd5"},
            {"BK1009", "时间简史", "史蒂芬·霍金", "科学技术", "9787535732309", 5, 5, "🌌", "#dcdff2"},
            {"BK1010", "置身事内", "兰小欢", "经济管理", "9787208171336", 6, 6, "🏙️", "#f2e2d8"}
        };
        for (Object[] b : books) jdbc.update("INSERT INTO books(id,title,author,category,isbn,total,available,emoji,color) VALUES(?,?,?,?,?,?,?,?,?)", b);

        Object[][] readers = {
            {"RD2024001", "林知夏", "学生", "138****2567", "linzx@example.com", "2024-09-12"},
            {"RD2024002", "陈一鸣", "教师", "139****8172", "chenym@example.com", "2024-03-08"},
            {"RD2024003", "周予安", "学生", "136****9041", "zhouya@example.com", "2024-10-21"},
            {"RD2024004", "许清和", "社会读者", "137****3956", "xuqh@example.com", "2025-01-16"},
            {"RD2024005", "沈星河", "学生", "135****6421", "shenxh@example.com", "2025-02-09"},
            {"RD2024006", "顾南枝", "教师", "139****1568", "guzh@example.com", "2025-05-23"}
        };
        for (Object[] r : readers) jdbc.update("INSERT INTO readers(id,name,type,phone,email,join_date) VALUES(?,?,?,?,?,?)", r[0],r[1],r[2],r[3],r[4],LocalDate.parse((String)r[5]));

        loan(jdbc,"LN3001","BK1001","RD2024001",-2,28,null,"active");
        loan(jdbc,"LN3002","BK1004","RD2024003",-17,13,null,"active");
        loan(jdbc,"LN3003","BK1003","RD2024002",-38,-8,null,"overdue");
        loan(jdbc,"LN3004","BK1006","RD2024004",-6,24,null,"active");
        loan(jdbc,"LN3005","BK1005","RD2024005",-45,-15,-12,"returned");
        loan(jdbc,"LN3006","BK1008","RD2024006",-9,21,null,"active");
        loan(jdbc,"LN3007","BK1002","RD2024001",-32,-2,null,"overdue");
        loan(jdbc,"LN3008","BK1009","RD2024003",-50,-20,-18,"returned");

        reservation(jdbc,"RSV1001","A03","RD2024001",1,"morning");
        reservation(jdbc,"RSV1002","A06","RD2024002",1,"morning");
        reservation(jdbc,"RSV1003","C04","RD2024003",1,"afternoon");
        reservation(jdbc,"RSV1004","D06","RD2024004",1,"afternoon");
        reservation(jdbc,"RSV1005","E02","RD2024005",1,"afternoon");
        reservation(jdbc,"RSV1006","B02","RD2024006",1,"evening");
        reservation(jdbc,"RSV1007","F07","RD2024001",1,"evening");
    }

    private void loan(JdbcTemplate jdbc, String id, String bookId, String readerId, int borrowedAgo,
                      int dueIn, Integer returnedAgo, String status) {
        LocalDate today = LocalDate.now();
        jdbc.update("INSERT INTO loans(id,book_id,reader_id,borrow_date,due_date,return_date,status) VALUES(?,?,?,?,?,?,?)",
                id, bookId, readerId, today.plusDays(borrowedAgo), today.plusDays(dueIn),
                returnedAgo == null ? null : today.plusDays(returnedAgo), status);
    }

    private void reservation(JdbcTemplate jdbc, String id, String seat, String reader, int daysIn, String slot) {
        jdbc.update("INSERT INTO seat_reservations(id,seat_id,reader_id,reservation_date,slot_name,status,created_at) VALUES(?,?,?,?,?,'booked',?)",
                id, seat, reader, LocalDate.now().plusDays(daysIn), slot, java.time.OffsetDateTime.now().toString());
    }
}
