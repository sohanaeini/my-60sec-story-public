-- Update feedback_sessions table to allow nullable user_id
ALTER TABLE public.feedback_sessions ALTER COLUMN user_id DROP NOT NULL;

-- Drop all existing policies for feedback_sessions
DROP POLICY IF EXISTS "Users can create feedback sessions" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Users can view their own feedback sessions" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Anyone can view feedback sessions by feedback_id" ON public.feedback_sessions;

-- Create new policies that allow anonymous feedback session creation
CREATE POLICY "Anyone can create feedback sessions" 
ON public.feedback_sessions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Public read access to feedback sessions" 
ON public.feedback_sessions 
FOR SELECT 
USING (true);

-- Update peer_feedback policies to work with nullable user_id in feedback_sessions
DROP POLICY IF EXISTS "Users can view their own feedback" ON public.peer_feedback;

CREATE POLICY "Anyone can view feedback by session" 
ON public.peer_feedback 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.feedback_sessions 
    WHERE feedback_sessions.feedback_id = peer_feedback.feedback_id
  )
);