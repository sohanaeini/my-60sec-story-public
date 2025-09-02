import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0';

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateRequest {
  mode: "paste" | "guided" | "resume";
  tone: string;
  pasteInput?: string;
  resumeText?: string;
  includePeerFeedback?: boolean;
  feedbackId?: string;
  guided?: {
    level: string;
    q1: string;
    q2: string;
    q3: string;
    q4: string;
    q5: string;
  };
}

const ARCHETYPES = {
  builder: {
    key: "builder",
    label: "The Builder",
    emoji: "🛠️",
    blurb: "turns ambiguity into systems that scale"
  },
  visionary: {
    key: "visionary", 
    label: "The Visionary",
    emoji: "🌍",
    blurb: "sees around corners and rallies people to a bold future"
  },
  investigator: {
    key: "investigator",
    label: "The Investigator", 
    emoji: "🔎",
    blurb: "digs into data and user signals to find truth"
  },
  connector: {
    key: "connector",
    label: "The Connector",
    emoji: "🤝", 
    blurb: "unites people and ideas to unlock momentum"
  },
  catalyst: {
    key: "catalyst",
    label: "The Catalyst",
    emoji: "⚡",
    blurb: "ships fast, iterates, and drives change"
  }
};

const TONE_GUIDELINES = {
  confident: "Authoritative yet approachable. Uses strong action verbs and specific achievements. Confident without being arrogant.",
  approachable: "Warm and conversational. Uses inclusive language and relatable examples. Professional but personable.",
  visionary: "Forward-thinking and inspiring. Focuses on impact and future possibilities. Uses aspirational language.",
  professional: "Polished and formal. Industry-standard terminology. Structured and comprehensive.",
  interview: "Confident yet conversational, like chatting with a friendly interviewer over coffee. Naturally engaging while remaining polished."
};

async function buildPrompt(request: GenerateRequest, peerFeedback?: any[]): Promise<string> {
  const { mode, tone, pasteInput, resumeText, guided } = request;
  
  const toneGuidance = TONE_GUIDELINES[tone as keyof typeof TONE_GUIDELINES] || TONE_GUIDELINES.confident;

  const systemPrompt = `You are the 60-Second Story Coach, an expert storytelling assistant that transforms career backgrounds into compelling, memorable narratives.

CORE PRINCIPLES:
- Clarity is paramount: Every story must have a clear hook, trajectory, and forward-looking intent
- Emotional resonance: Stories should feel authentic and confidence-building
- Practical utility: Outputs must be immediately usable in real networking situations
- Speed over perfection: Prioritize impact and usability

STORY STRUCTURE (60 seconds / ~120-150 words):
1. HOOK (15-20 words): Start with identity + unique angle or compelling background
2. TRAJECTORY (80-100 words): 2-3 key experiences that build logically, showing growth and impact
3. INTENT (20-30 words): Clear statement of what they're seeking or building toward

ARCHETYPE SELECTION CRITERIA:
- Builder 🛠️: Creates systems, processes, or technical solutions. Keywords: built, developed, engineered, scaled, automated
- Visionary 🌍: Focuses on big picture, future trends, or transformational change. Keywords: strategy, vision, transformation, innovation, future
- Investigator 🔎: Driven by data, research, and uncovering insights. Keywords: analyzed, researched, discovered, insights, data-driven
- Connector 🤝: Excels at relationships, partnerships, and bringing people together. Keywords: collaborated, partnerships, community, relationships, cross-functional
- Catalyst ⚡: Fast-moving, execution-focused, drives rapid change. Keywords: launched, shipped, accelerated, rapid, momentum

LINKEDIN INVITE NOTE RULES:
- Maximum 200 characters (strictly enforced)
- Include their name/background + specific reason for connecting
- Reference mutual interests or admiration for recipient's work
- Professional but warm tone
- Always include placeholder [Name] for personalization

TONE: ${tone} - ${toneGuidance}

${peerFeedback && peerFeedback.length > 0 ? `
PEER FEEDBACK (Incorporate these insights from colleagues/friends):
${peerFeedback.map((feedback, index) => `
Feedback ${index + 1}${feedback.respondent_name ? ` (from ${feedback.respondent_name})` : ''}:
- Team strength: ${feedback.q1}
- Impact example: ${feedback.q2}  
- Descriptive word: ${feedback.q3}
- Natural fit: ${feedback.q4}
- 10-second intro: ${feedback.q5}
`).join('\n')}

PEER FEEDBACK INTEGRATION:
- Use peer feedback to validate and enhance your story narrative
- Incorporate specific examples or strengths mentioned by peers
- Use their descriptive words to strengthen your positioning
- Reference their "impact examples" to add authenticity
- Balance self-narration with peer perspective for credibility
` : ''}`;

  if (mode === "paste" && pasteInput) {
    return `${systemPrompt}

TASK: Transform this rough story draft into a polished 60-second narrative.

INPUT STORY DRAFT:
${pasteInput}

INSTRUCTIONS:
1. Identify the strongest elements in their background
2. Restructure into Hook → Trajectory → Intent format
3. Choose the archetype that best fits their core strengths and working style
4. Create a LinkedIn invite that highlights their unique value proposition

Return only valid JSON in this exact format:
{
  "story60": "string",
  "archetypeKey": "builder|visionary|investigator|connector|catalyst",
  "linkedinInviteNote": "string"
}`;
  }

  if (mode === "resume" && resumeText) {
    return `${systemPrompt}

TASK: Extract the most compelling narrative thread from this resume and transform it into a 60-second story.

RESUME TEXT:
${resumeText}

INSTRUCTIONS:
1. Identify 2-3 most impressive/unique experiences that show clear progression
2. Find the common thread that connects their experiences (what drives them?)
3. Craft Hook that positions them uniquely in their field
4. Build Trajectory that shows growth and increasing impact
5. End with Intent that's specific and forward-looking
6. Choose archetype based on their dominant working style and achievements

Return only valid JSON in this exact format:
{
  "story60": "string",
  "archetypeKey": "builder|visionary|investigator|connector|catalyst",
  "linkedinInviteNote": "string"
}`;
  }

  if (mode === "guided" && guided) {
    const isEarlyCareer = guided.level === "early";
    
    if (isEarlyCareer) {
      return `${systemPrompt}

TASK: Craft a compelling early-career story that positions this person as someone with clear potential and direction.

EARLY CAREER INPUTS:
- Education: ${guided.q1}
- Field/Focus: ${guided.q2}
- Key Experience: ${guided.q3}
- Skills/Tools: ${guided.q4}
- Career Goals: ${guided.q5}

EARLY CAREER STRATEGY:
- Hook: Lead with unique background, challenge overcome, or distinctive combination of interests
- Trajectory: Highlight most impressive project/internship + key learning/growth moment
- Intent: Show clear direction and enthusiasm for specific type of role/impact
- Avoid: Generic statements, overly humble language, uncertainty about goals
- Emphasize: Potential, learning agility, specific skills, and clear career direction

Return only valid JSON in this exact format:
{
  "story60": "string",
  "archetypeKey": "builder|visionary|investigator|connector|catalyst",
  "linkedinInviteNote": "string"
}`;
    } else {
      return `${systemPrompt}

TASK: Craft a powerful experienced professional story that demonstrates leadership, impact, and strategic thinking.

EXPERIENCED PROFESSIONAL INPUTS:
- Current Role: ${guided.q1}
- Experience/Industries: ${guided.q2}
- Major Achievement: ${guided.q3}
- Skills/Leadership: ${guided.q4}
- Future Direction: ${guided.q5}

EXPERIENCED PROFESSIONAL STRATEGY:
- Hook: Lead with current position + unique angle or impressive background
- Trajectory: Highlight biggest achievement + strategic skills/leadership growth
- Intent: Articulate clear vision for next career chapter
- Avoid: Jargon-heavy language, laundry lists of responsibilities, vague goals
- Emphasize: Quantifiable impact, leadership examples, strategic thinking, and clear value proposition

Return only valid JSON in this exact format:
{
  "story60": "string",
  "archetypeKey": "builder|visionary|investigator|connector|catalyst",
  "linkedinInviteNote": "string"
}`;
    }
  }

  throw new Error("Invalid request format");
}

function truncateAtWordBoundary(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  
  const truncated = text.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  
  return lastSpace > 0 ? truncated.substring(0, lastSpace) : truncated;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Story generation request received');
    
    if (!openAIApiKey) {
      console.error('OpenAI API key not found');
      throw new Error('OpenAI API key not configured');
    }

    const request: GenerateRequest = await req.json();
    console.log('Request data:', { mode: request.mode, tone: request.tone, includePeerFeedback: request.includePeerFeedback });

    let peerFeedback = null;
    
    // Fetch peer feedback if requested and feedbackId is provided
    if (request.includePeerFeedback && request.feedbackId) {
      try {
        const supabaseClient = createClient(
          Deno.env.get('SUPABASE_URL') ?? '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
        );

        const { data: feedbackData, error: feedbackError } = await supabaseClient
          .from('peer_feedback')
          .select('*')
          .eq('feedback_id', request.feedbackId)
          .order('created_at', { ascending: false });

        if (!feedbackError && feedbackData && feedbackData.length > 0) {
          peerFeedback = feedbackData;
          console.log(`Found ${peerFeedback.length} peer feedback responses`);
        }
      } catch (error) {
        console.warn('Could not fetch peer feedback:', error);
        // Continue without peer feedback
      }
    }

    const prompt = await buildPrompt(request, peerFeedback);
    console.log('Generated prompt for OpenAI');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are the 60-Second Story Coach. Always return valid JSON responses that strictly follow the specified format.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: "json_object" },
        max_tokens: 600,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', response.status, errorData);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');
    
    const aiResponse = JSON.parse(data.choices[0].message.content);
    
    // Validate archetype key
    const archetypeKey = aiResponse.archetypeKey as keyof typeof ARCHETYPES;
    if (!ARCHETYPES[archetypeKey]) {
      console.error('Invalid archetype key:', archetypeKey);
      throw new Error('Invalid archetype returned by AI');
    }

    // Truncate LinkedIn invite note at word boundary
    const truncatedLinkedinNote = truncateAtWordBoundary(aiResponse.linkedinInviteNote, 200);

    const result = {
      story60: aiResponse.story60,
      archetype: ARCHETYPES[archetypeKey],
      linkedinInviteNote: truncatedLinkedinNote,
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      }
    };

    console.log('Story generation completed successfully');

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-story function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});