import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ToneSelect } from "./ToneSelect";
import { FeedbackCallout } from "@/components/FeedbackCallout";
import { PeerFeedbackAlert } from "@/components/PeerFeedbackAlert";
import { Tone } from "@/types";

interface PasteInputProps {
  value: string;
  onChange: (value: string) => void;
  tone: Tone;
  onToneChange: (tone: Tone) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onSwitchToGuided: () => void;
  showPeerFeedbackAlert?: boolean;
  peerFeedbackCount?: number;
}

export const PasteInput = ({ 
  value, 
  onChange, 
  tone, 
  onToneChange, 
  onSubmit, 
  isLoading,
  onSwitchToGuided,
  showPeerFeedbackAlert = false,
  peerFeedbackCount = 0
}: PasteInputProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-center mb-2">Paste Your Story</h2>
        <p className="text-muted-foreground text-center">
          Share your rough self-introduction and we'll help you refine it into something amazing
        </p>
      </div>

      <FeedbackCallout />
      
      <PeerFeedbackAlert show={showPeerFeedbackAlert} count={peerFeedbackCount} />

      <div className="bg-card rounded-2xl p-6 shadow-soft border space-y-6">
        <div className="space-y-3">
          <label htmlFor="story-draft" className="text-sm font-medium text-foreground">
            Your Story Draft
          </label>
          <Textarea
            id="story-draft"
            placeholder="Paste your rough self-introduction here... Tell us about your background, experience, and what makes you unique. Don't worry about perfection - we'll help you polish it!"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="min-h-[200px] resize-none text-base"
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>💡</span>
            <span>
              Not sure what to write?{" "}
              <button 
                onClick={onSwitchToGuided}
                className="text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/20 rounded"
              >
                Try Guided Form
              </button>
            </span>
          </div>
        </div>

        <ToneSelect value={tone} onValueChange={onToneChange} />

        <Button 
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          className="w-full"
          variant="hero"
          size="lg"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
              Generate My 60-Second Story
            </div>
          ) : (
            <>
              ✨ Generate My 60-Second Story
            </>
          )}
        </Button>
      </div>
    </div>
  );
};