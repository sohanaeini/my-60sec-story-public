import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Copy, CheckCircle, RotateCcw, Mic, Linkedin, RefreshCw, ChevronDown } from "lucide-react";
import { GenerateResponse, Tone } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface ResultCardProps {
  result: GenerateResponse;
  onStartOver: () => void;
  onRegenerate: (newTone: Tone) => void;
  currentTone: Tone;
  isRegenerating: boolean;
}

export const ResultCard = ({ result, onStartOver, onRegenerate, currentTone, isRegenerating }: ResultCardProps) => {
  const [copiedStory, setCopiedStory] = useState(false);
  const [copiedLinkedin, setCopiedLinkedin] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const { toast } = useToast();

  const toneOptions: { value: Tone; label: string; description: string }[] = [
    { value: "confident", label: "Confident", description: "Strong and assertive" },
    { value: "approachable", label: "Approachable", description: "Warm and friendly" },
    { value: "visionary", label: "Visionary", description: "Forward-thinking and inspiring" },
    { value: "friendly", label: "Friendly", description: "Casual and personable" },
    { value: "bold", label: "Bold", description: "Dynamic and impactful" },
    { value: "interview-ready", label: "Interview Ready", description: "Confident yet conversational" }
  ];

  const copyToClipboard = async (text: string, type: "story" | "linkedin") => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "story") {
        setCopiedStory(true);
        setTimeout(() => setCopiedStory(false), 2000);
      } else {
        setCopiedLinkedin(true);
        setTimeout(() => setCopiedLinkedin(false), 2000);
      }
      toast({
        title: "Copied to clipboard!",
        description: `Your ${type === "story" ? "60-second story" : "LinkedIn invite note"} has been copied.`,
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Please try selecting and copying the text manually.",
        variant: "destructive",
      });
    }
  };

  const handleToneSelect = (tone: Tone) => {
    setIsPopoverOpen(false);
    onRegenerate(tone);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-center mb-2">Your Story is Ready!</h2>
        <p className="text-muted-foreground text-center">
          Here's your polished 60-second pitch and LinkedIn tools
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Story */}
        <div className="lg:col-span-2">
          <Card className="p-6 shadow-elevated">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Mic className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-semibold">Your 60-Second Story</h3>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4 text-sm leading-relaxed">
                "{result.story60}"
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => copyToClipboard(result.story60, "story")}
                  variant="copy"
                  className="flex-1"
                >
                  {copiedStory ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Story
                    </>
                  )}
                </Button>
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="default"
                      disabled={isRegenerating}
                      className="gap-2"
                    >
                      {isRegenerating ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Regenerating...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4" />
                          Regenerate with a Different Tone
                          <ChevronDown className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-2 bg-background border border-border shadow-lg z-50" align="start">
                    <div className="space-y-1">
                      <div className="px-2 py-1 text-sm font-medium text-foreground">
                        Select a tone to regenerate:
                      </div>
                      {toneOptions.map((option) => (
                        <Button
                          key={option.value}
                          variant={option.value === currentTone ? "secondary" : "ghost"}
                          size="sm"
                          className="w-full justify-start text-left h-auto p-3 hover:bg-accent hover:text-accent-foreground"
                          onClick={() => handleToneSelect(option.value)}
                          disabled={option.value === currentTone}
                        >
                          <div className="w-full">
                            <div className="font-medium text-foreground">{option.label}</div>
                            <div className="text-xs text-muted-foreground">{option.description}</div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </Card>
        </div>

        {/* Archetype & LinkedIn */}
        <div className="space-y-6">
          {/* Story Archetype */}
          <Card className="p-6 shadow-elevated">
            <div className="text-center space-y-3">
              <div className="text-3xl">{result.archetype.emoji}</div>
              <h3 className="font-semibold text-lg">{result.archetype.label}</h3>
              <Badge variant="secondary" className="text-xs">
                Your Story Archetype
              </Badge>
              <p className="text-sm text-muted-foreground">
                You thrive on {result.archetype.blurb}.
              </p>
            </div>
          </Card>

          {/* LinkedIn Invite */}
          <Card className="p-6 shadow-elevated">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Linkedin className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">LinkedIn Invite Note</h3>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-3 text-sm">
                "{result.linkedinInviteNote}"
              </div>
              
              <div className="text-xs text-muted-foreground">
                {result.linkedinInviteNote.length} characters
              </div>

              <Button
                onClick={() => copyToClipboard(result.linkedinInviteNote, "linkedin")}
                variant="copy"
                className="w-full"
                size="sm"
              >
                {copiedLinkedin ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Copied LinkedIn Note
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy LinkedIn Note
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Separator />

      <div className="text-center">
        <Button
          onClick={onStartOver}
          variant="outline"
          className="mx-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Start Over
        </Button>
      </div>
    </div>
  );
};