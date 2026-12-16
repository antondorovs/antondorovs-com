CREATE TABLE lantern_relay_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
