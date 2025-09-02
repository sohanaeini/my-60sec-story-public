import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { ModeTabs } from "@/components/ModeTabs";
import { PasteInput } from "@/components/PasteInput";
import { GuidedForm } from "@/components/GuidedForm";
import { ResumeInput } from "@/components/ResumeInput";
import { LoadingOverlayWithFeedback } from "@/components/LoadingOverlayWithFeedback";
import { FeedbackDashboard } from "@/components/FeedbackDashboard";
import { useToast } from "@/hooks/use-toast";
import { GenerateRequest, GenerateResponse, Tone, UserLevel } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { trackPageView, StoryGenerationTimer } from "@/lib/analytics";

export const Build = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [mode, setMode] = useState<"paste" | "guided" | "resume">(
    (searchParams.get("mode") as "paste" | "guided" | "resume") || "paste"
  );
  const [isLoading, setIsLoading] = useState(false);
  
  // Peer feedback state
  const [usePeerFeedback, setUsePeerFeedback] = useState(false);
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [feedbackCount, setFeedbackCount] = useState(0);
  
  // Paste mode state
  const [pasteInput, setPasteInput] = useState("");
  const [pasteTone, setPasteTone] = useState<Tone>("confident");

  // Resume mode state
  const [resumeText, setResumeText] = useState("");
  const [resumeTone, setResumeTone] = useState<Tone>("confident");
  const [generationTimer, setGenerationTimer] = useState<StoryGenerationTimer | null>(null);

  // Track page view on mount
  useEffect(() => {
    const pageMap: Record<typeof mode, string> = {
      paste: 'build_paste',
      guided: 'build_guided', 
      resume: 'build_resume'
    };
    trackPageView(pageMap[mode]);
  }, [mode]);
  
  // Load feedback ID from localStorage if available
  // useEffect(() => {
  //   const storedFeedbackId = localStorage.getItem('feedbackId');
  //   if (storedFeedbackId) {
  //     setFeedbackId(storedFeedbackId);
  //   }
  // }, []);

  useEffect(() => {
  const checkFeedbackId = () => {
    const storedFeedbackId = localStorage.getItem('feedbackId');
    if (storedFeedbackId) {
      setFeedbackId(storedFeedbackId);
    }
  };

  // Initial check
  checkFeedbackId();

  // Poll every 1 second (or whatever interval makes sense)
  const interval = setInterval(checkFeedbackId, 1000);

  return () => clearInterval(interval);
}, []);


  const addPeerFeedbackToRequest = (request: any) => {
    if (usePeerFeedback && feedbackId && feedbackCount > 0) {
      console.log('🚀 Adding peer feedback to request:', {
        feedbackId,
        feedbackCount,
        usePeerFeedback
      });
      return {
        ...request,
        includePeerFeedback: true,
        feedbackId
      };
    }
    console.log('📝 Generating story without peer feedback');
    return request;
  };

  const handleFeedbackCountChange = (count: number) => {
    console.log('📊 Feedback count updated to:', count);
    setFeedbackCount(count);
  };
  const handlePasteSubmit = async () => {
    if (!pasteInput.trim()) return;
    
    setIsLoading(true);
    
    // Start timing the generation
    const timer = new StoryGenerationTimer('paste', pasteTone);
    setGenerationTimer(timer);
    
    try {
      const originalRequest = addPeerFeedbackToRequest({
        mode: 'paste' as const,
        tone: pasteTone,
        pasteInput
      });
      
      const { data, error } = await supabase.functions.invoke('generate-story', {
        body: originalRequest
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to generate story');
      }

      if (!data) {
        throw new Error('No data returned from story generation');
      }
      
      // Complete timing and track success
      timer.complete(true);
      
      sessionStorage.setItem('storyResult', JSON.stringify(data));
      sessionStorage.setItem('originalRequest', JSON.stringify(originalRequest));
      
      // Show success toast with peer feedback mention
      if (usePeerFeedback && feedbackCount > 0) {
        toast({
          title: "Story Generated Successfully!",
          description: `Your story has been enhanced with insights from ${feedbackCount} ${feedbackCount === 1 ? 'person' : 'people'}.`,
        });
      }
      
      navigate('/result');
    } catch (error) {
      console.error('Story generation error:', error);
      timer.complete(false);
      toast({
        title: "Error",
        description: "Failed to generate story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setGenerationTimer(null);
    }
  };

  const handleGuidedSubmit = async (data: {
    level: UserLevel;
    q1: string;
    q2: string; 
    q3: string;
    q4: string;
    q5: string;
    tone: Tone;
  }) => {
    setIsLoading(true);
    
    // Start timing the generation
    const timer = new StoryGenerationTimer('guided', data.tone);
    setGenerationTimer(timer);
    
    try {
      const originalRequest = addPeerFeedbackToRequest({
        mode: 'guided' as const,
        tone: data.tone,
        guided: {
          level: data.level,
          q1: data.q1,
          q2: data.q2,
          q3: data.q3,
          q4: data.q4,
          q5: data.q5
        }
      });
      
      const { data: result, error } = await supabase.functions.invoke('generate-story', {
        body: originalRequest
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to generate story');
      }

      if (!result) {
        throw new Error('No data returned from story generation');
      }
      
      // Complete timing and track success
      timer.complete(true);
      
      sessionStorage.setItem('storyResult', JSON.stringify(result));
      sessionStorage.setItem('originalRequest', JSON.stringify(originalRequest));
      
      // Show success toast with peer feedback mention
      if (usePeerFeedback && feedbackCount > 0) {
        toast({
          title: "Story Generated Successfully!",
          description: `Your story has been enhanced with insights from ${feedbackCount} ${feedbackCount === 1 ? 'person' : 'people'}.`,
        });
      }
      
      navigate('/result');
    } catch (error) {
      console.error('Story generation error:', error);
      timer.complete(false);
      toast({
        title: "Error",
        description: "Failed to generate story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setGenerationTimer(null);
    }
  };

  const handleResumeSubmit = async () => {
    if (!resumeText.trim()) return;
    
    setIsLoading(true);
    
    // Start timing the generation
    const timer = new StoryGenerationTimer('resume', resumeTone);
    setGenerationTimer(timer);
    
    try {
      const originalRequest = addPeerFeedbackToRequest({
        mode: 'resume' as const,
        tone: resumeTone,
        resumeText
      });
      
      const { data, error } = await supabase.functions.invoke('generate-story', {
        body: originalRequest
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to generate story');
      }

      if (!data) {
        throw new Error('No data returned from story generation');
      }
      
      // Complete timing and track success
      timer.complete(true);
      
      sessionStorage.setItem('storyResult', JSON.stringify(data));
      sessionStorage.setItem('originalRequest', JSON.stringify(originalRequest));
      
      // Show success toast with peer feedback mention
      if (usePeerFeedback && feedbackCount > 0) {
        toast({
          title: "Story Generated Successfully!",
          description: `Your story has been enhanced with insights from ${feedbackCount} ${feedbackCount === 1 ? 'person' : 'people'}.`,
        });
      }
      
      navigate('/result');
    } catch (error) {
      console.error('Story generation error:', error);
      timer.complete(false);
      toast({
        title: "Error",
        description: "Failed to generate story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setGenerationTimer(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <LoadingOverlayWithFeedback 
        isVisible={isLoading} 
        usePeerFeedback={usePeerFeedback}
        feedbackCount={feedbackCount}
      />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <ModeTabs value={mode} onValueChange={setMode} />
          
          <FeedbackDashboard
            feedbackId={feedbackId}
            usePeerFeedback={usePeerFeedback}
            onUsePeerFeedbackChange={setUsePeerFeedback}
            onFeedbackCountChange={handleFeedbackCountChange}
          />
          
          {mode === "paste" ? (
            <PasteInput
              value={pasteInput}
              onChange={setPasteInput}
              tone={pasteTone}
              onToneChange={setPasteTone}
              onSubmit={handlePasteSubmit}
              isLoading={isLoading}
              onSwitchToGuided={() => setMode("guided")}
              showPeerFeedbackAlert={usePeerFeedback && feedbackCount > 0}
              peerFeedbackCount={feedbackCount}
            />
          ) : mode === "guided" ? (
            <GuidedForm
              onSubmit={handleGuidedSubmit}
              isLoading={isLoading}
              showPeerFeedbackAlert={usePeerFeedback && feedbackCount > 0}
              peerFeedbackCount={feedbackCount}
            />
          ) : (
            <ResumeInput
              resumeText={resumeText}
              onResumeTextChange={setResumeText}
              tone={resumeTone}
              onToneChange={setResumeTone}
              onSubmit={handleResumeSubmit}
              isLoading={isLoading}
              showPeerFeedbackAlert={usePeerFeedback && feedbackCount > 0}
              peerFeedbackCount={feedbackCount}
            />
          )}
        </div>
      </main>
    </div>
  );
};