USE zhiyue_library;

-- Run in Navicat on an existing database. Safe to run repeatedly.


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
