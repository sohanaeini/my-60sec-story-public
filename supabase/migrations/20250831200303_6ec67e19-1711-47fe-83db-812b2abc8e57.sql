-- Make user_id nullable in peer_feedback table to allow anonymous submissions
ALTER TABLE public.peer_feedback ALTER COLUMN user_id DROP NOT NULL;

-- Update peer_feedback policies to allow anonymous submissions
DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.peer_feedback;

CREATE POLICY "Anyone can submit feedback" 
ON public.peer_feedback 
FOR INSERT 
WITH CHECK (true);