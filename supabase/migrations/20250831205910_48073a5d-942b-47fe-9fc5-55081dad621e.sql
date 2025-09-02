-- Enable realtime for peer_feedback table
ALTER TABLE peer_feedback REPLICA IDENTITY FULL;

-- Add the table to the realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE peer_feedback;