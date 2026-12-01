CREATE TABLE game_rounds (
  token_hash BINARY(32) NOT NULL PRIMARY KEY,
  session_hash BINARY(32) NOT NULL,
  game_key VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  created_at DATETIME(6) NOT NULL,
  expires_at DATETIME(6) NOT NULL,
  submitted_score INT UNSIGNED NULL,
  KEY round_expiry (expires_at),
  FOREIGN KEY (session_hash) REFERENCES sessions(token_hash) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE dino_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE snake_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE flappy_bird_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE game_of_life_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tanks_records (
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(24) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  best_score INT UNSIGNED NOT NULL,
  achieved_at DATETIME(6) NOT NULL,
  PRIMARY KEY (user_id, category),
  KEY rank_category (category, best_score, achieved_at, user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
