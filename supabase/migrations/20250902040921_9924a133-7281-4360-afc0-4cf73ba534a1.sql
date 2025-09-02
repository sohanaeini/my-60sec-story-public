-- SECURITY FIX: Remove public access to story_sessions table to protect user names
DROP POLICY IF EXISTS "Anyone can read story sessions" ON public.story_sessions;

-- SECURITY FIX: Create service role-only policy for story_sessions
CREATE POLICY "Service role can manage story sessions" 
ON public.story_sessions 
FOR ALL 
USING (auth.role() = 'service_role'::text)
WITH CHECK (auth.role() = 'service_role'::text);

-- SECURITY ENHANCEMENT: Add user-based failsafe policies for peer_feedback table
-- This provides backup access control if service role restrictions are modified
CREATE POLICY "Users can view feedback for their sessions" 
ON public.peer_feedback 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.feedback_sessions fs 
    WHERE fs.feedback_id = peer_feedback.feedback_id 
    AND fs.user_id = auth.uid()
  )
);

-- SECURITY ENHANCEMENT: Add user-based failsafe policies for feedback_sessions table  
CREATE POLICY "Users can view their own feedback sessions" 
ON public.feedback_sessions 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own feedback sessions" 
ON public.feedback_sessions 
FOR INSERT 
WITH CHECK (user_id = auth.uid() OR user_id IS NULL);