import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', // use service role key since no login
    );

    const { userName, sessionId } = await req.json();

    if (!userName || userName.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Name is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!sessionId || sessionId.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Session ID is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if this session already has a feedback link
    const { data: existingStorySession } = await supabaseClient
      .from('story_sessions')
      .select('feedback_id')
      .eq('session_id', sessionId.trim())
      .single();

    if (existingStorySession) {
      // Return existing feedback session
      const feedbackUrl = `${req.headers.get('origin')}/feedback/${existingStorySession.feedback_id}`;
      return new Response(
        JSON.stringify({
          feedbackId: existingStorySession.feedback_id,
          feedbackUrl,
          isExisting: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Generate unique feedback ID for new session
    const feedbackId = crypto.randomUUID().replace(/-/g, '').substring(0, 12);

    // Insert new story session mapping
    const { error: storySessionError } = await supabaseClient
      .from('story_sessions')
      .insert({
        session_id: sessionId.trim(),
        feedback_id: feedbackId,
        user_name: userName.trim(),
      });

    if (storySessionError) {
      console.error('Database error creating story session:', storySessionError);
      return new Response(JSON.stringify({ error: 'Failed to create feedback session' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Also insert into feedback_sessions for backwards compatibility
    const { error } = await supabaseClient
      .from('feedback_sessions')
      .insert({
        user_id: null, // Allow anonymous users
        feedback_id: feedbackId,
        user_name: userName.trim(),
      });

    if (error) {
      console.error('Database error:', error);
      return new Response(JSON.stringify({ error: 'Failed to create feedback session' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        feedbackId,
        feedbackUrl: `${req.headers.get('origin')}/feedback/${feedbackId}`,
        isExisting: false
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error generating feedback link:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
