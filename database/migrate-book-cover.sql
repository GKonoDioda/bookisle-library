USE zhiyue_library;

-- MySQL-compatible, safe to execute repeatedly.
SET @cover_image_exists = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'books'
    AND COLUMN_NAME = 'cover_image'
);
SET @cover_image_ddl = IF(
  @cover_image_exists = 0,
  'ALTER TABLE books ADD COLUMN cover_image LONGTEXT NULL',
  'SELECT "books.cover_image already exists" AS message'
);
PREPARE cover_image_stmt FROM @cover_image_ddl;
EXECUTE cover_image_stmt;
DEALLOCATE PREPARE cover_image_stmt;
