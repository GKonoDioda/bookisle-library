-- Run once for an existing database. The application startup also checks this column.
USE zhiyue_library;
SET @renewal_col_exists := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'loans' AND COLUMN_NAME = 'renewal_count'
);
SET @renewal_sql := IF(@renewal_col_exists = 0,
  'ALTER TABLE loans ADD COLUMN renewal_count INT NOT NULL DEFAULT 0',
  'SELECT 1');
PREPARE renewal_stmt FROM @renewal_sql;
EXECUTE renewal_stmt;
DEALLOCATE PREPARE renewal_stmt;
