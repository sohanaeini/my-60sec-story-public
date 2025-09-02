import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tone } from "@/types";

const toneOptions: { value: Tone; label: string; description: string }[] = [
  { value: "confident", label: "Confident", description: "Strong and assertive" },
  { value: "approachable", label: "Approachable", description: "Warm and friendly" },
  { value: "visionary", label: "Visionary", description: "Forward-thinking and inspiring" },
  { value: "friendly", label: "Friendly", description: "Casual and personable" },
  { value: "bold", label: "Bold", description: "Dynamic and impactful" },
  { value: "interview-ready", label: "Interview Ready", description: "Confident yet conversational" }
];

interface ToneSelectProps {
  value: Tone;
  onValueChange: (value: Tone) => void;
  showLabel?: boolean;
  size?: "default" | "sm";
}

export const ToneSelect = ({ value, onValueChange, showLabel = true, size = "default" }: ToneSelectProps) => {
  return (
    <div className="space-y-2">
      {showLabel && <label className="text-sm font-medium text-foreground">Tone</label>}
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={size === "sm" ? "w-32" : "w-full"}>
          <SelectValue placeholder="Select a tone" />
        </SelectTrigger>
        <SelectContent>
          {toneOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div>
                <div className="font-medium">{option.label}</div>
                {size === "default" && (
                  <div className="text-xs text-muted-foreground">{option.description}</div>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};