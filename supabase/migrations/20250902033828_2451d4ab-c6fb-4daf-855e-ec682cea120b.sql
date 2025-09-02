-- Add story_sessions table to map session IDs to feedback IDs
CREATE TABLE public.story_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  feedback_id TEXT NOT NULL UNIQUE,
  user_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on story_sessions
ALTER TABLE public.story_sessions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read story sessions (needed for feedback link generation)
CREATE POLICY "Anyone can read story sessions" 
ON public.story_sessions 
FOR SELECT 
USING (true);

-- Allow anyone to create story sessions (needed for anonymous users)
CREATE POLICY "Anyone can create story sessions" 
ON public.story_sessions 
FOR INSERT 
WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX idx_story_sessions_session_id ON public.story_sessions(session_id);
CREATE INDEX idx_story_sessions_feedback_id ON public.story_sessions(feedback_id);