USE zhiyue_library;

-- Run this in Navicat on database zhiyue_library for an existing installation.
-- Safe to rerun: creates the table only when missing.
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


-- Upgrade an existing table safely (MySQL 8+ compatible; does not delete data).
SET @has_requested_days = (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'loan_renewal_requests' AND COLUMN_NAME = 'requested_days'
);
SET @requested_days_sql = IF(@has_requested_days = 0,
  'ALTER TABLE loan_renewal_requests ADD COLUMN requested_days INT NOT NULL DEFAULT 30 AFTER status',
  'SELECT 1');
PREPARE requested_days_stmt FROM @requested_days_sql;
EXECUTE requested_days_stmt;
DEALLOCATE PREPARE requested_days_stmt;
