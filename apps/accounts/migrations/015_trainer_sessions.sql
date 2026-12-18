CREATE TABLE trainer_sessions (
  user_id BIGINT UNSIGNED NOT NULL,
  language CHAR(2) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  section ENUM('words','grammar') NOT NULL,
  revision BIGINT UNSIGNED NOT NULL,
  mutation_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  snapshot MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, language, section),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
