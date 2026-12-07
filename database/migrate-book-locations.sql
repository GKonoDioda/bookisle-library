-- 知阅图书馆：馆藏位置字段升级（MySQL 8+，如应用已自动升级可不必再次执行）
-- 如手动运行，请在 Navicat 选择 zhiyue_library 数据库执行。仅需执行一次。
ALTER TABLE books
  ADD COLUMN location_floor TINYINT NULL,
  ADD COLUMN location_zone CHAR(1) NULL,
  ADD COLUMN shelf_layer TINYINT NULL,
  ADD COLUMN book_code CHAR(2) NULL;

-- 为旧图书分配初始位置，书本编码 00-99 在全馆唯一；最多支持 100 个不同书本编码。
UPDATE books b
JOIN (SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM books) x ON x.id=b.id
SET b.location_floor = MOD(x.rn - 1, 3) + 1,
    b.location_zone = ELT(MOD(x.rn - 1, 4) + 1, 'A', 'B', 'C', 'D'),
    b.shelf_layer = MOD(x.rn - 1, 5) + 1,
    b.book_code = LPAD(MOD(x.rn - 1, 100), 2, '0');

CREATE UNIQUE INDEX uq_books_book_code ON books(book_code);
