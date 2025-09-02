import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { ResultCard } from "@/components/ResultCard";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { GenerateResponse, GenerateRequest, Tone } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { trackPageView, trackUserAction, trackTiming } from "@/lib/analytics";

export const Result = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [originalRequest, setOriginalRequest] = useState<GenerateRequest | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    const storedResult = sessionStorage.getItem('storyResult');
    const storedRequest = sessionStorage.getItem('originalRequest');
    
    if (storedResult && storedRequest) {
      setResult(JSON.parse(storedResult));
      setOriginalRequest(JSON.parse(storedRequest));
      trackPageView('result');
    } else {
      // Redirect to build if no result found
      navigate('/build');
    }
  }, [navigate]);

  const handleStartOver = () => {
    trackUserAction('start_over');
    sessionStorage.removeItem('storyResult');
    sessionStorage.removeItem('originalRequest');
    navigate('/build');
  };

  const handleRegenerate = async (newTone: Tone) => {
    if (!originalRequest) return;
    
    setIsRegenerating(true);
    const startTime = Date.now();

    try {
      // Track regeneration attempt
      trackUserAction('story_regenerated', {
        previous_tone: originalRequest.tone,
        new_tone: newTone,
        input_type: originalRequest.mode,
      });

      const { data, error } = await supabase.functions.invoke('generate-story', {
        body: {
          ...originalRequest,
          tone: newTone
        }
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to regenerate story');
      }

      if (!data) {
        throw new Error('No data returned from story regeneration');
      }
      
      const duration = Date.now() - startTime;
      setResult(data);
      sessionStorage.setItem('storyResult', JSON.stringify(data));
      
      // Update the original request with the new tone
      const updatedRequest = { ...originalRequest, tone: newTone as Tone };
      setOriginalRequest(updatedRequest);
      sessionStorage.setItem('originalRequest', JSON.stringify(updatedRequest));
      
      // Track regeneration success and timing
      trackTiming('story_regeneration_time', duration, {
        tone: newTone,
        input_type: originalRequest.mode,
      });
      
      toast({
        title: "Story regenerated",
        description: `Updated with ${newTone} tone.`,
      });
      
      // Smooth scroll to top of results
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Story regeneration error:', error);
      trackUserAction('story_regeneration_failed', {
        tone: newTone,
        input_type: originalRequest.mode,
        duration_ms: Date.now() - startTime,
      });
      toast({
        title: "Error",
        description: "Failed to regenerate story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!result) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your story...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <LoadingOverlay isVisible={isRegenerating} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <ResultCard 
            result={result} 
            onStartOver={handleStartOver}
            onRegenerate={handleRegenerate}
            currentTone={originalRequest?.tone || "confident"}
            isRegenerating={isRegenerating}
          />
        </div>
      </main>
    </div>
  );
};