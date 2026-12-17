CREATE TABLE language_course_preferences (
  user_id BIGINT UNSIGNED NOT NULL,
  language CHAR(2) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  daily_word_goal TINYINT UNSIGNED NULL,
  voice_mode ENUM('male', 'female', 'combo') NULL,
  PRIMARY KEY (user_id, language),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
