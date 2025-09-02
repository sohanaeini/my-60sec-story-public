-- First, drop existing overly permissive policies
DROP POLICY IF EXISTS "Anyone can create feedback sessions" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Public read access to feedback sessions" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.peer_feedback;
DROP POLICY IF EXISTS "Anyone can view feedback by session" ON public.peer_feedback;

-- Create restrictive RLS policies for feedback_sessions
-- Only allow service role (Edge Functions) to access this table
CREATE POLICY "Service role can manage feedback sessions" 
ON public.feedback_sessions 
FOR ALL 
USING (auth.role() = 'service_role') 
WITH CHECK (auth.role() = 'service_role');

-- Create restrictive RLS policies for peer_feedback
-- Only allow service role (Edge Functions) to access this table
CREATE POLICY "Service role can manage peer feedback" 
ON public.peer_feedback 
FOR ALL 
USING (auth.role() = 'service_role') 
WITH CHECK (auth.role() = 'service_role');

-- The tables already have RLS enabled, but let's ensure it's on
ALTER TABLE public.feedback_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_feedback ENABLE ROW LEVEL SECURITY;