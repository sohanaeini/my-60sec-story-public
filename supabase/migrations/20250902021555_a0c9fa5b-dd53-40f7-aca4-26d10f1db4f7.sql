-- Create analytics_events table for tracking user interactions
CREATE TABLE public.analytics_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_name TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'page_view', 'user_action', 'completion', 'timing'
  page_name TEXT,
  user_action TEXT,
  metadata JSONB DEFAULT '{}',
  session_id TEXT,
  user_agent TEXT,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert analytics events (for tracking)
CREATE POLICY "Anyone can insert analytics events" 
ON public.analytics_events 
FOR INSERT 
WITH CHECK (true);

-- Create policy for viewing analytics events (admin access)
CREATE POLICY "Public read access to analytics events" 
ON public.analytics_events 
FOR SELECT 
USING (true);

-- Create indexes for performance
CREATE INDEX idx_analytics_events_event_name ON public.analytics_events(event_name);
CREATE INDEX idx_analytics_events_timestamp ON public.analytics_events(timestamp DESC);
CREATE INDEX idx_analytics_events_event_type ON public.analytics_events(event_type);
CREATE INDEX idx_analytics_events_page_name ON public.analytics_events(page_name);

-- Create function for analytics aggregation
CREATE OR REPLACE FUNCTION public.get_analytics_summary(
  start_date TIMESTAMP WITH TIME ZONE DEFAULT (now() - interval '30 days'),
  end_date TIMESTAMP WITH TIME ZONE DEFAULT now()
)
RETURNS TABLE (
  metric_name TEXT,
  metric_value NUMERIC,
  additional_data JSONB
) 
LANGUAGE plpgsql
AS $$
BEGIN
  -- Page views
  RETURN QUERY
  SELECT 
    'total_page_views'::TEXT,
    COUNT(*)::NUMERIC,
    jsonb_build_object('breakdown', jsonb_object_agg(page_name, page_count))
  FROM (
    SELECT page_name, COUNT(*) as page_count
    FROM public.analytics_events 
    WHERE event_type = 'page_view' 
    AND timestamp BETWEEN start_date AND end_date
    GROUP BY page_name
  ) page_stats;

  -- Story generations
  RETURN QUERY
  SELECT 
    'total_story_generations'::TEXT,
    COUNT(*)::NUMERIC,
    jsonb_build_object('breakdown', jsonb_object_agg(input_type, generation_count))
  FROM (
    SELECT 
      COALESCE(metadata->>'input_type', 'unknown') as input_type,
      COUNT(*) as generation_count
    FROM public.analytics_events 
    WHERE event_name = 'story_generation_started'
    AND timestamp BETWEEN start_date AND end_date
    GROUP BY metadata->>'input_type'
  ) generation_stats;

  -- Completion rate
  RETURN QUERY
  SELECT 
    'completion_rate'::TEXT,
    CASE 
      WHEN total_starts > 0 THEN ROUND((completed_stories::NUMERIC / total_starts::NUMERIC) * 100, 2)
      ELSE 0
    END,
    jsonb_build_object(
      'total_starts', total_starts,
      'completed_stories', completed_stories
    )
  FROM (
    SELECT 
      COUNT(*) FILTER (WHERE event_name = 'story_generation_started') as total_starts,
      COUNT(*) FILTER (WHERE event_name = 'story_generation_completed') as completed_stories
    FROM public.analytics_events 
    WHERE timestamp BETWEEN start_date AND end_date
  ) completion_stats;

  -- Average generation time
  RETURN QUERY
  SELECT 
    'avg_generation_time_seconds'::TEXT,
    ROUND(AVG((metadata->>'duration_ms')::NUMERIC / 1000), 2),
    jsonb_build_object(
      'min_seconds', ROUND(MIN((metadata->>'duration_ms')::NUMERIC / 1000), 2),
      'max_seconds', ROUND(MAX((metadata->>'duration_ms')::NUMERIC / 1000), 2),
      'total_samples', COUNT(*)
    )
  FROM public.analytics_events 
  WHERE event_name = 'story_generation_completed'
  AND metadata->>'duration_ms' IS NOT NULL
  AND timestamp BETWEEN start_date AND end_date;

  -- Sharing rate
  RETURN QUERY
  SELECT 
    'total_feedback_links_generated'::TEXT,
    COUNT(*)::NUMERIC,
    jsonb_build_object('unique_sessions', COUNT(DISTINCT session_id))
  FROM public.analytics_events 
  WHERE event_name = 'feedback_link_generated'
  AND timestamp BETWEEN start_date AND end_date;

  -- Peer response rate
  RETURN QUERY
  SELECT 
    'total_peer_feedback_submitted'::TEXT,
    COUNT(*)::NUMERIC,
    jsonb_build_object('unique_feedback_sessions', COUNT(DISTINCT metadata->>'feedback_id'))
  FROM public.analytics_events 
  WHERE event_name = 'peer_feedback_submitted'
  AND timestamp BETWEEN start_date AND end_date;

  -- Most popular tones
  RETURN QUERY
  SELECT 
    'popular_tones'::TEXT,
    0::NUMERIC,
    jsonb_object_agg(tone, tone_count ORDER BY tone_count DESC)
  FROM (
    SELECT 
      COALESCE(metadata->>'tone', 'unknown') as tone,
      COUNT(*) as tone_count
    FROM public.analytics_events 
    WHERE event_name IN ('story_generation_started', 'story_regenerated')
    AND metadata->>'tone' IS NOT NULL
    AND timestamp BETWEEN start_date AND end_date
    GROUP BY metadata->>'tone'
    ORDER BY COUNT(*) DESC
    LIMIT 10
  ) tone_stats;

  -- Regeneration behavior
  RETURN QUERY
  SELECT 
    'total_regenerations'::TEXT,
    COUNT(*)::NUMERIC,
    jsonb_build_object(
      'unique_sessions', COUNT(DISTINCT session_id),
      'avg_regenerations_per_session', ROUND(COUNT(*)::NUMERIC / NULLIF(COUNT(DISTINCT session_id), 0), 2)
    )
  FROM public.analytics_events 
  WHERE event_name = 'story_regenerated'
  AND timestamp BETWEEN start_date AND end_date;

END;
$$;