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
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    const { feedbackId, respondentName, q1, q2, q3, q4, q5 } = await req.json();

    // Get feedback session to find user_id
    const { data: session, error: sessionError } = await supabaseClient
      .from('feedback_sessions')
      .select('user_id')
      .eq('feedback_id', feedbackId)
      .single();

    if (sessionError || !session) {
      return new Response(JSON.stringify({ error: 'Invalid feedback link' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Submit feedback
    const { error } = await supabaseClient
      .from('peer_feedback')
      .insert({
        user_id: session.user_id, // This can now be null for anonymous sessions
        feedback_id: feedbackId,
        respondent_name: respondentName,
        q1,
        q2,
        q3,
        q4,
        q5
      });

    if (error) {
      console.error('Database error:', error);
      return new Response(JSON.stringify({ error: 'Failed to submit feedback' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});