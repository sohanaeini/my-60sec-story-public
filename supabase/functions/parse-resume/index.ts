import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting resume parsing...');
    
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      console.error('No file provided');
      return new Response(
        JSON.stringify({ error: 'No file provided' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);

    let resumeText = "";
    
    if (file.type === "text/plain") {
      resumeText = await file.text();
      console.log('Successfully extracted text from TXT file');
    } else {
      // For PDF and DOCX files, return a helpful error message for now
      // since these require complex parsing libraries
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      
      if (fileExtension === 'pdf') {
        return new Response(
          JSON.stringify({ 
            error: 'PDF files are not yet supported. Please convert your resume to a text (.txt) file or copy and paste the content directly.' 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      } else if (fileExtension === 'docx' || fileExtension === 'doc') {
        return new Response(
          JSON.stringify({ 
            error: 'DOCX/DOC files are not yet supported. Please convert your resume to a text (.txt) file or copy and paste the content directly.' 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      } else {
        return new Response(
          JSON.stringify({ 
            error: 'Unsupported file type. Please upload a text (.txt) file or copy and paste your resume content directly.' 
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    if (!resumeText.trim()) {
      console.error('No text extracted from file');
      return new Response(
        JSON.stringify({ 
          error: 'The file appears to be empty. Please check your file or paste your resume text directly.' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Limit to approximately first 3 pages worth of content
    const words = resumeText.split(/\s+/);
    const maxWords = 1500; // Approximate words per 3 pages
    const limitedText = words.slice(0, maxWords).join(" ");

    console.log(`Successfully extracted ${limitedText.length} characters from resume`);

    return new Response(
      JSON.stringify({ resumeText: limitedText.trim() }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in parse-resume function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'There was an error processing your file. Please try uploading a text (.txt) file or paste your resume content directly.' 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});