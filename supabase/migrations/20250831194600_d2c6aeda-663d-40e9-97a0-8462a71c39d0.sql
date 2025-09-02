-- Create peer_feedback table
CREATE TABLE public.peer_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  feedback_id TEXT NOT NULL UNIQUE,
  respondent_name TEXT,
  q1 TEXT NOT NULL,
  q2 TEXT NOT NULL, 
  q3 TEXT NOT NULL,
  q4 TEXT NOT NULL,
  q5 TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create feedback_sessions table to track feedback requests
CREATE TABLE public.feedback_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  feedback_id TEXT NOT NULL UNIQUE,
  user_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.peer_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for peer_feedback
CREATE POLICY "Anyone can submit feedback" 
ON public.peer_feedback 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can view their own feedback" 
ON public.peer_feedback 
FOR SELECT 
USING (user_id = auth.uid());

-- Create policies for feedback_sessions  
CREATE POLICY "Users can create feedback sessions" 
ON public.feedback_sessions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own feedback sessions" 
ON public.feedback_sessions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view feedback sessions by feedback_id"
ON public.feedback_sessions
FOR SELECT
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_peer_feedback_feedback_id ON public.peer_feedback(feedback_id);
CREATE INDEX idx_peer_feedback_user_id ON public.peer_feedback(user_id);
CREATE INDEX idx_feedback_sessions_feedback_id ON public.feedback_sessions(feedback_id);
CREATE INDEX idx_feedback_sessions_user_id ON public.feedback_sessions(user_id);