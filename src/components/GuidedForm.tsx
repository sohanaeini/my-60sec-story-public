import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ToneSelect } from "./ToneSelect";
import { FeedbackCallout } from "@/components/FeedbackCallout";
import { PeerFeedbackAlert } from "@/components/PeerFeedbackAlert";
import { UserLevel, Tone } from "@/types";

interface GuidedFormProps {
  onSubmit: (data: {
    level: UserLevel;
    q1: string;
    q2: string;
    q3: string;
    q4: string;
    q5: string;
    tone: Tone;
  }) => void;
  isLoading: boolean;
  showPeerFeedbackAlert?: boolean;
  peerFeedbackCount?: number;
}

const earlyCareerQuestions = [
  { key: "q1", label: "Name & School/Degree", placeholder: "e.g., Sarah Johnson, Computer Science at Stanford University" },
  { key: "q2", label: "Field of Study / Focus Area", placeholder: "e.g., Machine Learning, Data Science, Software Engineering" },
  { key: "q3", label: "Key Project, Internship, or Research Experience", placeholder: "Describe your most significant project or experience..." },
  { key: "q4", label: "Skills or Tools Mastered", placeholder: "e.g., Python, React, SQL, Data Analysis" },
  { key: "q5", label: "Career Goal or Role You're Seeking", placeholder: "e.g., Software Engineer at a tech startup, Data Scientist role" }
];

const experiencedQuestions = [
  { key: "q1", label: "Name & Current Role/Title", placeholder: "e.g., Michael Chen, Senior Product Manager at TechCorp" },
  { key: "q2", label: "Years of Experience / Industries Worked In", placeholder: "e.g., 8 years in fintech and healthcare technology" },
  { key: "q3", label: "Biggest Project, Product, or Achievement", placeholder: "Describe your most significant accomplishment..." },
  { key: "q4", label: "Skills + Leadership Highlights", placeholder: "e.g., Team leadership, strategic planning, product development" },
  { key: "q5", label: "Future Direction / What You Want Next", placeholder: "e.g., VP of Product role, startup founder, consulting" }
];

export const GuidedForm = ({ 
  onSubmit, 
  isLoading, 
  showPeerFeedbackAlert = false,
  peerFeedbackCount = 0 
}: GuidedFormProps) => {
  const [level, setLevel] = useState<UserLevel>("early");
  const [tone, setTone] = useState<Tone>("confident");
  const [answers, setAnswers] = useState({
    q1: "",
    q2: "",
    q3: "",
    q4: "",
    q5: ""
  });

  const questions = level === "early" ? earlyCareerQuestions : experiencedQuestions;

  const handleSubmit = () => {
    onSubmit({
      level,
      ...answers,
      tone
    });
  };

  const isFormValid = Object.values(answers).every(answer => answer.trim());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-center mb-2">Tell Your Story</h2>
        <p className="text-muted-foreground text-center">
          Start from scratch with our step-by-step form that helps you craft your story from the ground up
        </p>
      </div>

      <FeedbackCallout />
      
      <PeerFeedbackAlert show={showPeerFeedbackAlert} count={peerFeedbackCount} />

      <div className="bg-card rounded-2xl p-6 shadow-soft border space-y-6">
        <Tabs value={level} onValueChange={(value) => setLevel(value as UserLevel)}>
          <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 rounded-xl">
            <TabsTrigger 
              value="early" 
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-soft"
            >
              Early Career
            </TabsTrigger>
            <TabsTrigger 
              value="experienced" 
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-soft"
            >
              Experienced Professional
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-4">
          {questions.map((question, index) => (
            <div key={question.key} className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {question.label}
              </label>
              {index === 2 ? (
                <Textarea
                  placeholder={question.placeholder}
                  value={answers[question.key as keyof typeof answers]}
                  onChange={(e) => setAnswers(prev => ({ 
                    ...prev, 
                    [question.key]: e.target.value 
                  }))}
                  className="min-h-[100px] resize-none"
                />
              ) : (
                <Input
                  placeholder={question.placeholder}
                  value={answers[question.key as keyof typeof answers]}
                  onChange={(e) => setAnswers(prev => ({ 
                    ...prev, 
                    [question.key]: e.target.value 
                  }))}
                />
              )}
            </div>
          ))}
        </div>

        <ToneSelect value={tone} onValueChange={setTone} />

        <Button 
          onClick={handleSubmit}
          disabled={!isFormValid || isLoading}
          className="w-full"
          variant="hero"
          size="lg"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full" />
              Generate My Story
            </div>
          ) : (
            <>
              ✨ Generate My Story
            </>
          )}
        </Button>
      </div>
    </div>
  );
};