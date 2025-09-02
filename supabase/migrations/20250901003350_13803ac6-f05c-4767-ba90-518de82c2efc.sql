-- Remove the unique constraint on feedback_id to allow multiple submissions per feedback session
ALTER TABLE peer_feedback DROP CONSTRAINT IF EXISTS peer_feedback_feedback_id_key;