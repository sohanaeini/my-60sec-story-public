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

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', // use service role key for RLS bypass
    );

    const { feedbackId } = await req.json();

    if (!feedbackId || feedbackId.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'feedbackId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify that this feedback session exists
    const { data: feedbackSession, error: sessionError } = await supabaseClient
      .from('feedback_sessions')
      .select('*')
      .eq('feedback_id', feedbackId.trim())
      .single();

    if (sessionError || !feedbackSession) {
      console.error('Invalid feedback session:', sessionError);
      return new Response(JSON.stringify({ error: 'Invalid feedback link' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch all feedback for this session
    const { data: feedback, error: feedbackError } = await supabaseClient
      .from('peer_feedback')
      .select('*')
      .eq('feedback_id', feedbackId.trim())
      .order('created_at', { ascending: false });

    if (feedbackError) {
      console.error('Database error fetching feedback:', feedbackError);
      return new Response(JSON.stringify({ error: 'Failed to fetch feedback' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        feedback: feedback || [],
        session: feedbackSession,
        count: feedback?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error fetching feedback:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});