import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { ToneSelect } from "@/components/ToneSelect";
import { FeedbackCallout } from "@/components/FeedbackCallout";
import { PeerFeedbackAlert } from "@/components/PeerFeedbackAlert";
import { Tone } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface ResumeInputProps {
  resumeText: string;
  onResumeTextChange: (text: string) => void;
  tone: Tone;
  onToneChange: (tone: Tone) => void;
  onSubmit: () => void;
  isLoading: boolean;
  showPeerFeedbackAlert?: boolean;
  peerFeedbackCount?: number;
}

export const ResumeInput = ({
  resumeText,
  onResumeTextChange,
  tone,
  onToneChange,
  onSubmit,
  isLoading,
  showPeerFeedbackAlert = false,
  peerFeedbackCount = 0
}: ResumeInputProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const loadPDFJS = async () => {
    // Dynamically load PDF.js from CDN
    if (typeof window !== 'undefined' && !(window as any).pdfjsLib) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      document.head.appendChild(script);
      
      await new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = reject;
      });

      // Set the worker source
      (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    return (window as any).pdfjsLib;
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const pdfjsLib = await loadPDFJS();
      const arrayBuffer = await file.arrayBuffer();
      
      const pdf = await pdfjsLib.getDocument({ 
        data: arrayBuffer,
        // Disable font loading to avoid potential issues
        disableFontFace: true,
        // Set max pages to process
        maxPages: 3
      }).promise;
      
      let fullText = "";
      const maxPages = Math.min(3, pdf.numPages);
      
      for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Extract text items and join them
          const pageText = textContent.items
            .map((item: any) => {
              // Handle different item types
              if (item.str) {
                return item.str;
              }
              return '';
            })
            .filter(text => text.trim().length > 0)
            .join(' ');
          
          if (pageText.trim()) {
            fullText += pageText + '\n\n';
          }
        } catch (pageError) {
          console.warn(`Error processing page ${pageNum}:`, pageError);
          // Continue with other pages even if one fails
        }
      }

      return fullText.trim();
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error("We couldn't read this PDF file. The file might be corrupted or password-protected. Please try a different PDF or paste your text directly.");
    }
  };

  const extractTextFromTXT = async (file: File): Promise<string> => {
    try {
      const text = await file.text();
      return text.trim();
    } catch (error) {
      console.error('TXT extraction error:', error);
      throw new Error("We couldn't read this text file. Please try a different file or paste your text directly.");
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    try {
      let extractedText = "";

      // Check file size (limit to 10MB)
      if (file.size > 10 * 1024 * 1024) {
        throw new Error("File is too large. Please use a file smaller than 10MB.");
      }

      if (file.type === "application/pdf") {
        extractedText = await extractTextFromPDF(file);
      } else if (file.type === "text/plain") {
        extractedText = await extractTextFromTXT(file);
      } else {
        // Check file extension as fallback
        const fileName = file.name.toLowerCase();
        if (fileName.endsWith('.pdf')) {
          extractedText = await extractTextFromPDF(file);
        } else if (fileName.endsWith('.txt')) {
          extractedText = await extractTextFromTXT(file);
        } else {
          throw new Error("Unsupported file type. Please upload a PDF or TXT file.");
        }
      }

      if (!extractedText.trim()) {
        throw new Error("We couldn't extract any text from this file. The file might be empty, corrupted, or contain only images. Please try a different file or paste your text directly.");
      }

      // Limit to approximately first 3 pages worth of content
      const words = extractedText.split(/\s+/);
      const maxWords = 1500; // Approximate words per 3 pages
      const limitedText = words.slice(0, maxWords).join(" ");

      onResumeTextChange(limitedText);
      toast({
        title: "Resume uploaded successfully",
        description: `Text has been extracted from your ${file.type === "application/pdf" ? "PDF" : "text"} file.`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "We couldn't process this file. Please try a different file or paste your text directly.";
      setError(errorMessage);
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = () => {
    if (!resumeText.trim()) {
      setError("Please upload a resume file or paste resume text.");
      return;
    }
    onSubmit();
  };

  return (
    <div className="space-y-6">
      <FeedbackCallout />
      
      <PeerFeedbackAlert show={showPeerFeedbackAlert} count={peerFeedbackCount} />
      
      <Card className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Upload Your Resume</h2>
          <p className="text-muted-foreground">
            Upload your resume and we'll help you craft your story.
          </p>
        </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <Label htmlFor="file-upload" className="text-sm font-medium">
            Upload Resume (PDF or TXT)
          </Label>
          <div className="mt-2">
            <input
              ref={fileInputRef}
              id="file-upload"
              type="file"
              accept=".pdf,.txt"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isProcessing || isLoading}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing || isLoading}
              className="w-full h-24 border-dashed"
            >
              {isProcessing ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                  <span>Processing file...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-6 w-6" />
                  <span>Click to upload resume</span>
                  <span className="text-xs text-muted-foreground">PDF or TXT files (up to 10MB)</span>
                </div>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-muted-foreground">OR</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <div>
          <Label htmlFor="resume-text" className="text-sm font-medium">
            Paste Resume Text
          </Label>
          <Textarea
            id="resume-text"
            placeholder="Paste your resume text here..."
            value={resumeText}
            onChange={(e) => {
              onResumeTextChange(e.target.value);
              if (error) setError(null);
            }}
            className="mt-2 min-h-[200px] resize-none"
            disabled={isLoading || isProcessing}
          />
        </div>

        <ToneSelect value={tone} onValueChange={onToneChange} />

        <Button 
          onClick={handleSubmit}
          disabled={isLoading || isProcessing || !resumeText.trim()}
          className="w-full"
        >
          {isLoading ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full mr-2" />
              Crafting Your Story...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4 mr-2" />
              Generate My Story
            </>
          )}
        </Button>
      </div>
      </Card>
    </div>
  );
};