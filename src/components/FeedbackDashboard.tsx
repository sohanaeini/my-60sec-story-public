import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, MessageSquare, Clock, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PeerFeedback } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { trackUserAction } from "@/lib/analytics";

interface FeedbackDashboardProps {
  usePeerFeedback: boolean;
  onUsePeerFeedbackChange: (use: boolean) => void;
  feedbackId?: string;
  onFeedbackCountChange?: (count: number) => void;
}

export const FeedbackDashboard = ({ 
  usePeerFeedback, 
  onUsePeerFeedbackChange,
  feedbackId,
  onFeedbackCountChange
}: FeedbackDashboardProps) => {
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [recentFeedback, setRecentFeedback] = useState<PeerFeedback[]>([]);
  const [allFeedback, setAllFeedback] = useState<PeerFeedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newFeedbackIds, setNewFeedbackIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousCountRef = useRef(0);

  useEffect(() => {
    // Load toggle state from localStorage
    const savedToggleState = localStorage.getItem(`usePeerFeedback_${feedbackId}`);
    if (savedToggleState !== null) {
      const shouldUse = savedToggleState === 'true';
      console.log('🔄 Loading saved peer feedback preference:', shouldUse);
      onUsePeerFeedbackChange(shouldUse);
    }
  }, [feedbackId, onUsePeerFeedbackChange]);

  useEffect(() => {
      if (!feedbackId) {
    setIsLoading(false);
    setFeedbackCount(0); // ensure count is 0 if no feedbackId
    setRecentFeedback([]);
    return;
  }

    const fetchFeedback = async () => {
      console.log('📊 Fetching peer feedback for feedbackId:', feedbackId);

      try {
        const { data, error } = await supabase.functions.invoke('fetch-feedback', {
          body: { feedbackId }
        });

        if (!error && data && data.feedback) {
          console.log('✅ Fetched peer feedback:', data.feedback.length, 'responses');
          
          const previousCount = previousCountRef.current;
          const newCount = data.feedback.length;
          
          // Check if we have new feedback
          if (newCount > previousCount && previousCount > 0) {
            console.log('🎉 New feedback detected!', { previousCount, newCount });
            
            // Find new feedback items
            const newFeedback = data.feedback.slice(0, newCount - previousCount);
            const newIds = new Set<string>(newFeedback.map((f: PeerFeedback) => f.id));
            setNewFeedbackIds(newIds);
            
            // Show toast for new feedback
            const latestFeedback = newFeedback[0];
            toast({
              title: "New feedback received!",
              description: `${latestFeedback?.respondent_name || 'Someone'} just submitted feedback.`,
            });
            
            // Auto-enable toggle if this is the first feedback and user hasn't manually disabled it
            const savedToggleState = localStorage.getItem(`usePeerFeedback_${feedbackId}`);
            if (previousCount === 0 && savedToggleState === null) {
              console.log('🚀 Auto-enabling peer feedback toggle (first feedback received)');
              onUsePeerFeedbackChange(true);
            }
            
            // Remove new feedback highlighting after 5 seconds
            setTimeout(() => {
              setNewFeedbackIds(new Set());
            }, 5000);
          }
          setFeedbackCount(newCount);
          setAllFeedback(data.feedback);
if (newCount > 0) {
  setRecentFeedback(data.feedback.slice(0, 3));
} else {
  setRecentFeedback([]); // clear old feedback so "No feedback yet" shows
}

          onFeedbackCountChange?.(newCount);
          previousCountRef.current = newCount;
          
          // Auto-enable toggle if feedback exists and user hasn't manually disabled it (initial load)
          if (previousCount === 0) {
            const savedToggleState = localStorage.getItem(`usePeerFeedback_${feedbackId}`);
            if (newCount > 0 && savedToggleState === null) {
              console.log('🚀 Auto-enabling peer feedback toggle (first time with feedback)');
              onUsePeerFeedbackChange(true);
            }
          }
        } else if (error) {
          console.error('❌ Error fetching feedback:', error);
        }
      } catch (error) {
        console.error('❌ Error fetching feedback:', error);
      } finally {
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchFeedback();

    // Set up auto-refresh every 5 seconds
    intervalRef.current = setInterval(() => {
      console.log('🔄 Auto-refreshing feedback data...');
      fetchFeedback();
    }, 5000);

    return () => {
      if (intervalRef.current) {
        console.log('🛑 Clearing feedback auto-refresh interval');
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [feedbackId, onFeedbackCountChange, onUsePeerFeedbackChange, toast]);

  const handleToggleChange = (checked: boolean) => {
    console.log('🔄 Peer feedback toggle changed to:', checked);
    onUsePeerFeedbackChange(checked);
    localStorage.setItem(`usePeerFeedback_${feedbackId}`, checked.toString());
  };

  if (!feedbackId) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="border-accent/20 bg-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-primary" />
            Peer Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
            <span className="text-sm text-muted-foreground">Checking for feedback...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <Card className="border-accent/20 bg-accent/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5 text-primary" />
          Peer Feedback
          {feedbackCount > 0 && (
            <Badge variant="default" className="ml-2 bg-blue-100 text-blue-800 border-blue-200">
              🔄 Auto-refresh
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          Insights from your professional network to enhance your story
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {feedbackCount > 0 ? (
                <>
                  <span className="font-bold text-primary">{feedbackCount}</span> {feedbackCount === 1 ? 'person has' : 'people have'} submitted feedback
                </>
              ) : (
                "No feedback yet"
              )}
            </span>
            {feedbackCount > 0 && (
              <Badge variant="default" className="ml-2 bg-green-100 text-green-800 border-green-200">
                ✅ Active
              </Badge>
            )}
          </div>
        </div>

        {feedbackCount > 0 && (
          <>
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="use-feedback" className="text-sm font-medium">
                  Incorporate peer feedback into story generation
                </Label>
                <p className="text-xs text-muted-foreground">
                  AI will blend your input with peer insights for more authentic stories
                </p>
              </div>
              <Switch
                id="use-feedback"
                checked={usePeerFeedback}
                onCheckedChange={handleToggleChange}
                disabled={feedbackCount === 0}
              />
            </div>

            {recentFeedback.length > 0 && (
              <>
                <Separator />
                
                <div className="space-y-3">
                  <h4 className="text-sm font-medium">Recent Feedback</h4>
                  {recentFeedback.map((feedback) => {
                    const isNew = newFeedbackIds.has(feedback.id);
                    return (
                      <div 
                        key={feedback.id} 
                        className={`bg-background/50 rounded-lg p-3 space-y-2 transition-all duration-1000 ${
                          isNew 
                            ? 'animate-pulse border-2 border-primary/30 bg-primary/5 shadow-lg' 
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium">
                            {feedback.respondent_name || 'Anonymous'}
                            {isNew && (
                              <span className="ml-2 text-xs text-primary font-bold animate-bounce">
                                ✨ Just received!
                              </span>
                            )}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(feedback.created_at)}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <p><span className="font-medium">Key strength:</span> {feedback.q1.slice(0, 60)}{feedback.q1.length > 60 ? '...' : ''}</p>
                          <p><span className="font-medium">Describes you as:</span> {feedback.q3}</p>
                        </div>
                      </div>
                    );
                  })}
                  
                  {feedbackCount > 0 && (
                    <div className="text-center pt-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-xs">
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle>All Peer Feedback ({feedbackCount} responses)</DialogTitle>
                            <DialogDescription>
                              Complete feedback submissions from your professional network
                            </DialogDescription>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4">
                            <div className="space-y-6">
                              {allFeedback.map((feedback, index) => (
                                <div key={feedback.id} className="border rounded-lg p-4 bg-background/50">
                                  <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                      <Badge variant="secondary">#{index + 1}</Badge>
                                      <span className="font-medium">
                                        {feedback.respondent_name || 'Anonymous'}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                      <Clock className="h-4 w-4" />
                                      {formatTimeAgo(feedback.created_at)}
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-3 text-sm">
                                    <div>
                                      <h4 className="font-medium text-foreground mb-1">What is this person's key professional strength?</h4>
                                      <p className="text-muted-foreground">{feedback.q1}</p>
                                    </div>
                                    
                                    <div>
                                      <h4 className="font-medium text-foreground mb-1">What impact have they made in previous roles?</h4>
                                      <p className="text-muted-foreground">{feedback.q2}</p>
                                    </div>
                                    
                                    <div>
                                      <h4 className="font-medium text-foreground mb-1">How would you describe them professionally in 3-5 words?</h4>
                                      <p className="text-muted-foreground">{feedback.q3}</p>
                                    </div>
                                    
                                    <div>
                                      <h4 className="font-medium text-foreground mb-1">What's a specific example of their problem-solving or leadership?</h4>
                                      <p className="text-muted-foreground">{feedback.q4}</p>
                                    </div>
                                    
                                    <div>
                                      <h4 className="font-medium text-foreground mb-1">What unique value do they bring to teams?</h4>
                                      <p className="text-muted-foreground">{feedback.q5}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};