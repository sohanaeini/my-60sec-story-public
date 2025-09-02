import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Link2, Copy, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface FeedbackCalloutProps {
  className?: string;
}

export const FeedbackCallout = ({ className }: FeedbackCalloutProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [userName, setUserName] = useState("");
  const [feedbackUrl, setFeedbackUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Check for existing feedback link on component mount
  useEffect(() => {
    const checkExistingFeedback = async () => {
      const sessionId = sessionStorage.getItem('analytics_session_id');
      const storedFeedbackId = localStorage.getItem('feedbackId');
      const storedUserName = localStorage.getItem('feedbackUserName');
      
      // If we have stored feedback info for this session, use it
      if (storedFeedbackId && storedUserName && sessionId) {
        setFeedbackUrl(`${window.location.origin}/feedback/${storedFeedbackId}`);
        setUserName(storedUserName);
      }
      setIsLoading(false);
    };

    checkExistingFeedback();
  }, []);

  const handleGenerateLink = async () => {
    if (!userName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name for the feedback form.",
        variant: "destructive"
      });
      return;
    }

    // Get or create session ID
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem('analytics_session_id', sessionId);
    }

    setIsGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-feedback-link', {
        body: {
          userName: userName.trim(),
          sessionId: sessionId
        }
      });

      if (error) {
        throw error;
      }

      setFeedbackUrl(data.feedbackUrl);
      
      // Store feedback ID and user name in localStorage for persistence across tabs
      localStorage.setItem('feedbackId', data.feedbackId);
      localStorage.setItem('feedbackUserName', userName.trim());
      
      const toastTitle = data.isExisting ? "Existing Feedback Link Found!" : "Feedback Link Generated!";
      const toastDescription = data.isExisting 
        ? "Using your existing feedback link. Share this with friends to get their input."
        : "Share this link with friends to get their input.";
      
      toast({
        title: toastTitle,
        description: toastDescription,
      });
    } catch (error) {
      console.error('Error generating feedback link:', error);
      toast({
        title: "Error",
        description: "Failed to generate feedback link. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(feedbackUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Please manually copy the link",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <Card className={`border-primary/20 bg-primary/5 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            <p className="text-sm text-muted-foreground">Checking for existing feedback link...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (feedbackUrl) {
    return (
      <Card className={`border-primary/20 bg-primary/5 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Link2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Your Feedback Link</h4>
                <p className="text-sm text-muted-foreground">
                  This is your unique feedback link - share it with friends to get their perspective on your story.
                </p>
              </div>
              
              <div className="flex gap-2">
                <Input 
                  value={feedbackUrl} 
                  readOnly 
                  className="text-sm"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="flex-shrink-0"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (showNameInput) {
    return (
      <Card className={`border-primary/20 bg-primary/5 ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Generate Feedback Link</h4>
                <p className="text-sm text-muted-foreground">
                  Enter your name as it will appear to people giving feedback.
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="userName" className="text-sm">Your Name</Label>
                <Input
                  id="userName"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g., Alex Smith"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleGenerateLink();
                    }
                  }}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowNameInput(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleGenerateLink}
                  disabled={isGenerating || !userName.trim()}
                >
                  {isGenerating ? "Generating..." : "Generate Link"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-primary/20 bg-primary/5 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-semibold text-sm mb-1">✨ Want feedback from friends?</h4>
            <p className="text-sm text-muted-foreground mb-3">
              Generate a link to ask your network sa few quick questions and gatherauthentic insights for your story.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowNameInput(true)}
              className="text-primary border-primary hover:bg-primary hover:text-primary-foreground"
            >
              Generate Feedback Link
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};