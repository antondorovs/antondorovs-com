CREATE TABLE language_word_attempts (
  user_id BIGINT UNSIGNED NOT NULL,
  language CHAR(2) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  attempt_key VARCHAR(150) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  word_id VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  studied_on DATE NOT NULL,
  grade ENUM('Again', 'Hard', 'Good', 'Easy') NOT NULL,
  rated_at BIGINT UNSIGNED NOT NULL,
  mastered TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, language, attempt_key),
  KEY language_word_history (user_id, language, word_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
