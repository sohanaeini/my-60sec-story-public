import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, List, Upload } from "lucide-react";

interface ModeTabsProps {
  value: "paste" | "guided" | "resume";
  onValueChange: (value: "paste" | "guided" | "resume") => void;
}

export const ModeTabs = ({ value, onValueChange }: ModeTabsProps) => {
  return (
    <Tabs value={value} onValueChange={onValueChange} className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 rounded-xl">
        <TabsTrigger 
          value="paste" 
          className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-soft"
        >
          <FileText className="h-4 w-4" />
          Paste Your Story
        </TabsTrigger>
        <TabsTrigger 
          value="guided" 
          className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-soft"
        >
          <List className="h-4 w-4" />
          Guided Form
        </TabsTrigger>
        <TabsTrigger 
          value="resume" 
          className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-soft"
        >
          <Upload className="h-4 w-4" />
          Resume
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};