-- Restore publicly accessible policies for feedback system
-- This reverts the database to the original state with public read access

-- Drop any restrictive policies that may have been added
DROP POLICY IF EXISTS "Allow read access with valid feedback_id" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Allow feedback access for valid sessions only" ON public.peer_feedback;
DROP POLICY IF EXISTS "Restricted feedback session access" ON public.feedback_sessions;
DROP POLICY IF EXISTS "Restricted peer feedback access" ON public.peer_feedback;

-- Restore original public read access policies for feedback_sessions
CREATE POLICY "Public read access to feedback sessions" 
ON public.feedback_sessions 
FOR SELECT 
USING (true);

-- Restore original public read access policies for peer_feedback  
CREATE POLICY "Anyone can view feedback by session" 
ON public.peer_feedback 
FOR SELECT 
USING (true);