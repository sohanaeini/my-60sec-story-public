import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { trackPageView, trackUserAction } from "@/lib/analytics";

export const Feedback = () => {
  const { feedbackId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    respondentName: "",
    q1: "",
    q2: "",
    q3: "",
    q4: "",
    q5: ""
  });

  const questions = [
    "What's one strength you think I bring to a team?",
    "What's one time I made a strong impact (big or small)?", 
    "What's one word you'd use to describe me?",
    "What role or type of work do you think I'm a natural fit for?",
    "If you had 10 seconds to introduce me to someone, what would you say?"
  ];

  useEffect(() => {
    const fetchSession = async () => {
      if (!feedbackId) {
        navigate('/');
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('fetch-feedback', {
          body: { feedbackId }
        });

        if (error || !data.session) {
          toast({
            title: "Invalid Link",
            description: "This feedback link is not valid or has expired.",
            variant: "destructive"
          });
          navigate('/');
          return;
        }

        setSession(data.session);
        trackPageView('feedback', { feedback_id: feedbackId });
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching session:', error);
        toast({
          title: "Invalid Link",
          description: "This feedback link is not valid or has expired.",
          variant: "destructive"
        });
        navigate('/');
      }
    };

    fetchSession();
  }, [feedbackId, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.respondentName || !formData.q1 || !formData.q2 || !formData.q3 || !formData.q4 || !formData.q5) {
      toast({
        title: "Missing Information",
        description: "Please fill out all fields.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke('submit-feedback', {
        body: {
          feedbackId,
          ...formData
        }
      });

      if (error) {
        throw error;
      }

      // Track successful feedback submission
      trackUserAction('peer_feedback_submitted', {
        feedback_id: feedbackId,
        has_name: !!formData.respondentName,
      });

      setSubmitted(true);
      toast({
        title: "Thank you!",
        description: "Your feedback has been submitted successfully.",
      });
    } catch (error) {
      console.error('Error submitting feedback:', error);
      trackUserAction('peer_feedback_failed', {
        feedback_id: feedbackId,
        error: error.message,
      });
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <LoadingOverlay isVisible={true} />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-2xl mx-auto text-center">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Thank You! 🎉</CardTitle>
                <CardDescription>
                  Your feedback has been submitted successfully. This will help {session?.user_name} tell their story more clearly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => navigate('/')} className="mt-4">
                  Visit StoryCoach
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <LoadingOverlay isVisible={isSubmitting} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Help {session?.user_name} Sharpen Their Story</CardTitle>
              <CardDescription>
                Answer these quick questions to help them create a more authentic and impactful professional story.
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="respondentName">Your Name (Optional)</Label>
                  <Input
                    id="respondentName"
                    value={formData.respondentName}
                    onChange={(e) => setFormData({ ...formData, respondentName: e.target.value })}
                    placeholder="How would you like to be credited?"
                  />
                </div>

                {questions.map((question, index) => (
                  <div key={index}>
                    <Label htmlFor={`q${index + 1}`}>{question}</Label>
                    {index === 2 ? (
                      <Input
                        id={`q${index + 1}`}
                        value={formData[`q${index + 1}` as keyof typeof formData]}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          [`q${index + 1}`]: e.target.value 
                        })}
                        placeholder="One word..."
                        required
                      />
                    ) : (
                      <Textarea
                        id={`q${index + 1}`}
                        value={formData[`q${index + 1}` as keyof typeof formData]}
                        onChange={(e) => setFormData({ 
                          ...formData, 
                          [`q${index + 1}`]: e.target.value 
                        })}
                        placeholder="Share your thoughts..."
                        rows={3}
                        required
                      />
                    )}
                  </div>
                ))}

                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};