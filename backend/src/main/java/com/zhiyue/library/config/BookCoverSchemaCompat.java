package com.zhiyue.library.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** Adds optional columns required by newer releases to existing local MySQL databases. */
@Component
public class BookCoverSchemaCompat implements ApplicationRunner {
    private final JdbcTemplate jdbcTemplate;

    public BookCoverSchemaCompat(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'books' AND COLUMN_NAME = 'cover_image'",
                Integer.class);
        if (count == null || count == 0) {
            jdbcTemplate.execute("ALTER TABLE books ADD COLUMN cover_image LONGTEXT NULL");
        }
        ensureLocationColumns();
        backfillBookLocationsAndCreateUniqueIndex();
        ensureReaderProfileColumns();

        Integer renewalColumn = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'loans' AND COLUMN_NAME = 'renewal_count'",
                Integer.class);
        if (renewalColumn == null || renewalColumn == 0) {
            jdbcTemplate.execute("ALTER TABLE loans ADD COLUMN renewal_count INT NOT NULL DEFAULT 0");
        }
        Integer renewalRequestColumn = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'loan_renewal_requests' AND COLUMN_NAME = 'requested_days'",
                Integer.class);
        if (renewalRequestColumn != null && renewalRequestColumn == 0) {
            jdbcTemplate.execute("ALTER TABLE loan_renewal_requests ADD COLUMN requested_days INT NOT NULL DEFAULT 30 AFTER status");
        }
    }


    private void ensureReaderProfileColumns() {
        ensureTableColumn("readers", "qq_number", "VARCHAR(20) NULL");
        ensureTableColumn("readers", "avatar_image", "LONGTEXT NULL");
    }

    private void ensureTableColumn(String table, String column, String definition) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?",
                Integer.class, table, column);
        if (count == null || count == 0) {
            jdbcTemplate.execute("ALTER TABLE " + table + " ADD COLUMN " + column + " " + definition);
        }
    }

    private void ensureLocationColumns() {
        ensureColumn("location_floor", "TINYINT NULL");
        ensureColumn("location_zone", "CHAR(1) NULL");
        ensureColumn("shelf_layer", "TINYINT NULL");
        ensureColumn("book_code", "CHAR(2) NULL");
    }

    private void ensureColumn(String column, String definition) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='books' AND COLUMN_NAME=?",
                Integer.class, column);
        if (count == null || count == 0) {
            jdbcTemplate.execute("ALTER TABLE books ADD COLUMN " + column + " " + definition);
        }
    }

    /** Assign legacy books a valid shelf location and a unique two-digit book code before enabling the unique index. */
    private void backfillBookLocationsAndCreateUniqueIndex() {
        java.util.List<java.util.Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT id,location_floor,location_zone,shelf_layer,book_code FROM books ORDER BY id");
        java.util.Set<String> used = new java.util.HashSet<>();
        java.util.Map<String, String> retained = new java.util.HashMap<>();
        for (java.util.Map<String, Object> row : rows) {
            String id = String.valueOf(row.get("id"));
            Object raw = row.get("book_code");
            String code = raw == null ? "" : String.valueOf(raw).trim();
            if (code.matches("\\d{2}") && used.add(code)) retained.put(id, code);
        }
        int index = 0;
        for (java.util.Map<String, Object> row : rows) {
            String id = String.valueOf(row.get("id"));
            int floor = validInt(row.get("location_floor"), 1, 3) ? ((Number)row.get("location_floor")).intValue() : (index % 3) + 1;
            Object rawZone = row.get("location_zone");
            String zone = rawZone == null ? "" : String.valueOf(rawZone).trim().toUpperCase();
            if (!java.util.List.of("A", "B", "C", "D").contains(zone)) zone = String.valueOf("ABCD".charAt(index % 4));
            int layer = validInt(row.get("shelf_layer"), 1, 5) ? ((Number)row.get("shelf_layer")).intValue() : (index % 5) + 1;
            String code = retained.get(id);
            if (code == null) {
                code = nextFreeCode(used);
                used.add(code);
            }
            jdbcTemplate.update("UPDATE books SET location_floor=?,location_zone=?,shelf_layer=?,book_code=? WHERE id=?", floor, zone, layer, code, id);
            index++;
        }
        if (rows.size() > 100) throw new IllegalStateException("当前图书数量超过两位书本编码（00-99）的容量，请先扩展 book_code 编码规则后再启动系统。");
        Integer indexCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='books' AND INDEX_NAME='uq_books_book_code'",
                Integer.class);
        if (indexCount == null || indexCount == 0) jdbcTemplate.execute("CREATE UNIQUE INDEX uq_books_book_code ON books(book_code)");
    }

    private boolean validInt(Object value, int min, int max) {
        return value instanceof Number n && n.intValue() >= min && n.intValue() <= max;
    }

    private String nextFreeCode(java.util.Set<String> used) {
        for (int i = 0; i < 100; i++) {
            String code = String.format("%02d", i);
            if (!used.contains(code)) return code;
        }
        throw new IllegalStateException("两位书本编码（00-99）已经用完，无法自动分配馆藏位置。");
    }

}
