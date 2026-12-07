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
  qq_number VARCHAR(20) NULL,
  avatar_image LONGTEXT NULL,
  join_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_readers_name (name),
  INDEX idx_readers_phone (phone)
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


-- Separate login credentials for administrators and readers. Passwords are stored as BCrypt hashes.
-- reader_id intentionally has no FK because the legacy /api/state sync replaces reader rows in one transaction.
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


-- Reader renewal requests require administrator approval before a loan due date is changed.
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
