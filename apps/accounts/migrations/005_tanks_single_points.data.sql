UPDATE advs_account_migrations SET checksum = checksum WHERE version = '002_records.sql';

UPDATE tanks_records SET best_score = best_score DIV 100;

UPDATE game_rounds
SET submitted_score = submitted_score DIV 100
WHERE game_key = 'tanks' AND submitted_score IS NOT NULL;
