-- Enable realtime for peer_feedback table
ALTER TABLE public.peer_feedback REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.peer_feedback;