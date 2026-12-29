-- Vantins payments: idempotent MySQL/MariaDB schema. Select the Vantins database before importing.

CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) PRIMARY KEY, request_id VARCHAR(36) NOT NULL UNIQUE, stripe_intent_id VARCHAR(255) UNIQUE,
    reference VARCHAR(80) NOT NULL, payment_type VARCHAR(80) NOT NULL, full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL, phone VARCHAR(30) NOT NULL, notes TEXT, amount_cents INT NOT NULL,
    fee_cents INT NOT NULL DEFAULT 0, total_cents INT NOT NULL,
    status VARCHAR(64) NOT NULL DEFAULT 'creating', consent_at VARCHAR(32) NOT NULL,
    created_at VARCHAR(32) NOT NULL, updated_at VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS stripe_events (
    id VARCHAR(255) PRIMARY KEY, payment_id VARCHAR(36) NOT NULL, type VARCHAR(100) NOT NULL, received_at VARCHAR(32) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS payment_notifications (
    id VARCHAR(400) PRIMARY KEY, payment_id VARCHAR(36) NOT NULL, kind VARCHAR(64) NOT NULL,
    recipient VARCHAR(254) NOT NULL, provider_id VARCHAR(255), sent_at VARCHAR(32),
    UNIQUE KEY idx_payment_notifications_key (payment_id, kind, recipient)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
