CREATE DATABASE IF NOT EXISTS zhiyue_library CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE zhiyue_library;
CREATE TABLE IF NOT EXISTS books (
  id VARCHAR(32) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  isbn VARCHAR(32) NULL,
  total INT NOT NULL DEFAULT 1,
  available INT NOT NULL DEFAULT 1,
  emoji VARCHAR(16) NOT NULL DEFAULT '📚',
  color VARCHAR(16) NOT NULL DEFAULT '#dcebe8',
  cover_image LONGTEXT NULL,
  location_floor TINYINT NULL,
  location_zone CHAR(1) NULL,
  shelf_layer TINYINT NULL,
  book_code CHAR(2) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_books_total CHECK (total >= 1),
  CONSTRAINT chk_books_available CHECK (available >= 0 AND available <= total),
  INDEX idx_books_title (title),
  INDEX idx_books_category (category),
  INDEX idx_books_isbn (isbn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Existing databases missing optional columns (cover_image/location) are upgraded by BookCoverSchemaCompat at startup.

CREATE TABLE IF NOT EXISTS readers (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT '学生',
  phone VARCHAR(40) NULL,
  email VARCHAR(120) NULL,
  join_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_readers_name (name),
  INDEX idx_readers_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Separate credentials for ADMIN and USER roles. The application creates BCrypt hashes at startup.
-- reader_id deliberately has no FK because the legacy state-sync endpoint replaces reader rows.
CREATE TABLE IF NOT EXISTS auth_accounts (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  `role` VARCHAR(10) NOT NULL,
  reader_id VARCHAR(32) NULL,
  display_name VARCHAR(80) NOT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_auth_role CHECK (`role` IN ('ADMIN','USER')),
  UNIQUE KEY uq_auth_username (username),
  UNIQUE KEY uq_auth_reader (reader_id),
  INDEX idx_auth_role_enabled (`role`, enabled)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS loans (
  id VARCHAR(32) PRIMARY KEY,
  book_id VARCHAR(32) NOT NULL,
  reader_id VARCHAR(32) NOT NULL,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  renewal_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_loans_book FOREIGN KEY (book_id) REFERENCES books(id),
  CONSTRAINT fk_loans_reader FOREIGN KEY (reader_id) REFERENCES readers(id),
  INDEX idx_loans_reader (reader_id),
  INDEX idx_loans_book (book_id),
  INDEX idx_loans_due_status (due_date, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS seat_reservations (
  id VARCHAR(32) PRIMARY KEY,
  seat_id VARCHAR(8) NOT NULL,
  reader_id VARCHAR(32) NOT NULL,
  reservation_date DATE NOT NULL,
  slot_name VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'booked',
  created_at VARCHAR(40) NOT NULL,
  cancelled_at VARCHAR(40) NULL,
  active_seat_key VARCHAR(128) GENERATED ALWAYS AS (
    CASE WHEN status = 'booked' THEN CONCAT(reservation_date, '#', slot_name, '#', seat_id) ELSE NULL END
  ) STORED,
  active_reader_key VARCHAR(128) GENERATED ALWAYS AS (
    CASE WHEN status = 'booked' THEN CONCAT(reservation_date, '#', slot_name, '#', reader_id) ELSE NULL END
  ) STORED,
  CONSTRAINT fk_reservations_reader FOREIGN KEY (reader_id) REFERENCES readers(id),
  CONSTRAINT chk_reservation_slot CHECK (slot_name IN ('morning', 'afternoon', 'evening')),
  UNIQUE KEY uq_active_seat (active_seat_key),
  UNIQUE KEY uq_active_reader (active_reader_key),
  INDEX idx_reservations_date_slot (reservation_date, slot_name, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Demo seed data. INSERT IGNORE makes this script safe to execute more than once.
INSERT IGNORE INTO books(id,title,author,category,isbn,total,available,emoji,color) VALUES
('BK1001','人类简史：从动物到上帝','尤瓦尔·赫拉利','历史文化','9787508647357',8,7,'🌍','#d8e6db'),
('BK1002','设计中的设计','原研哉','艺术设计','9787805019212',6,5,'🎨','#f3e1c7'),
('BK1003','深入理解计算机系统','Randal E. Bryant','计算机','9787111544937',12,11,'💻','#dce5f8'),
('BK1004','百年孤独','加西亚·马尔克斯','文学小说','9787544253994',10,9,'📖','#f0dadd'),
('BK1005','原则','瑞·达利欧','经济管理','9787508684031',7,7,'📈','#e5dfef'),
('BK1006','万历十五年','黄仁宇','历史文化','9787108009821',9,8,'🏮','#f0dfcc'),
('BK1007','算法导论','Thomas H. Cormen','计算机','9787111407010',5,5,'🧩','#d7e8e8'),
('BK1008','活着','余华','文学小说','9787506365437',10,9,'🌱','#dfebd5'),
('BK1009','时间简史','史蒂芬·霍金','科学技术','9787535732309',5,5,'🌌','#dcdff2'),
('BK1010','置身事内','兰小欢','经济管理','9787208171336',6,6,'🏙️','#f2e2d8');

INSERT IGNORE INTO readers(id,name,type,phone,email,join_date) VALUES
('RD2024001','林知夏','学生','138****2567','linzx@example.com','2024-09-12'),
('RD2024002','陈一鸣','教师','139****8172','chenym@example.com','2024-03-08'),
('RD2024003','周予安','学生','136****9041','zhouya@example.com','2024-10-21'),
('RD2024004','许清和','社会读者','137****3956','xuqh@example.com','2025-01-16'),
('RD2024005','沈星河','学生','135****6421','shenxh@example.com','2025-02-09'),
('RD2024006','顾南枝','教师','139****1568','guzh@example.com','2025-05-23');

INSERT IGNORE INTO loans(id,book_id,reader_id,borrow_date,due_date,return_date,status) VALUES
('LN3001','BK1001','RD2024001',DATE_SUB(CURDATE(),INTERVAL 2 DAY),DATE_ADD(CURDATE(),INTERVAL 28 DAY),NULL,'active'),
('LN3002','BK1004','RD2024003',DATE_SUB(CURDATE(),INTERVAL 17 DAY),DATE_ADD(CURDATE(),INTERVAL 13 DAY),NULL,'active'),
('LN3003','BK1003','RD2024002',DATE_SUB(CURDATE(),INTERVAL 38 DAY),DATE_SUB(CURDATE(),INTERVAL 8 DAY),NULL,'overdue'),
('LN3004','BK1006','RD2024004',DATE_SUB(CURDATE(),INTERVAL 6 DAY),DATE_ADD(CURDATE(),INTERVAL 24 DAY),NULL,'active'),
('LN3005','BK1005','RD2024005',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_SUB(CURDATE(),INTERVAL 12 DAY),'returned'),
('LN3006','BK1008','RD2024006',DATE_SUB(CURDATE(),INTERVAL 9 DAY),DATE_ADD(CURDATE(),INTERVAL 21 DAY),NULL,'active'),
('LN3007','BK1002','RD2024001',DATE_SUB(CURDATE(),INTERVAL 32 DAY),DATE_SUB(CURDATE(),INTERVAL 2 DAY),NULL,'overdue'),
('LN3008','BK1009','RD2024003',DATE_SUB(CURDATE(),INTERVAL 50 DAY),DATE_SUB(CURDATE(),INTERVAL 20 DAY),DATE_SUB(CURDATE(),INTERVAL 18 DAY),'returned');

INSERT IGNORE INTO seat_reservations(id,seat_id,reader_id,reservation_date,slot_name,status,created_at) VALUES
('RSV1001','A03','RD2024001',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'morning','booked',NOW()),
('RSV1002','A06','RD2024002',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'morning','booked',NOW()),
('RSV1003','C04','RD2024003',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'afternoon','booked',NOW()),
('RSV1004','D06','RD2024004',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'afternoon','booked',NOW()),
('RSV1005','E02','RD2024005',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'afternoon','booked',NOW()),
('RSV1006','B02','RD2024006',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'evening','booked',NOW()),
('RSV1007','F07','RD2024001',DATE_ADD(CURDATE(),INTERVAL 1 DAY),'evening','booked',NOW());


-- Reader feedback sent directly to administrators.
CREATE TABLE IF NOT EXISTS user_feedback (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  reader_id VARCHAR(32) NULL,
  role VARCHAR(10) NOT NULL,
  subject VARCHAR(120) NOT NULL,
  content VARCHAR(3000) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  admin_reply VARCHAR(3000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_feedback_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- One rating per reader and book; re-rating updates the reader's previous score.
CREATE TABLE IF NOT EXISTS book_ratings (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  book_id VARCHAR(32) NOT NULL,
  reader_id VARCHAR(32) NOT NULL,
  score TINYINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rating_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  CONSTRAINT fk_rating_reader FOREIGN KEY (reader_id) REFERENCES readers(id) ON DELETE CASCADE,
  CONSTRAINT chk_rating_score CHECK (score BETWEEN 1 AND 5),
  UNIQUE KEY uq_rating_reader_book (book_id, reader_id),
  INDEX idx_rating_book (book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Reader discussion / viewpoints for each catalogue book.
CREATE TABLE IF NOT EXISTS book_discussions (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  book_id VARCHAR(32) NOT NULL,
  reader_id VARCHAR(32) NOT NULL,
  reader_name VARCHAR(80) NOT NULL,
  content VARCHAR(1000) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'visible',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_discussion_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  CONSTRAINT fk_discussion_reader FOREIGN KEY (reader_id) REFERENCES readers(id) ON DELETE CASCADE,
  INDEX idx_discussion_book_created (book_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Reader renewal requests require administrator approval before changing a due date.
CREATE TABLE IF NOT EXISTS loan_renewal_requests (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  loan_id VARCHAR(32) NOT NULL,
  reader_id VARCHAR(32) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  requested_days INT NOT NULL DEFAULT 30,
  admin_reply VARCHAR(500) NULL,
  reader_notified TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_renewal_request_loan FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE,
  CONSTRAINT fk_renewal_request_reader FOREIGN KEY (reader_id) REFERENCES readers(id) ON DELETE CASCADE,
  INDEX idx_renewal_request_status_created (status, created_at),
  INDEX idx_renewal_request_reader_notify (reader_id, reader_notified, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
