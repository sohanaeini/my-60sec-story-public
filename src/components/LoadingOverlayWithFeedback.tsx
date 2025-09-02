import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";

interface LoadingOverlayWithFeedbackProps {
  isVisible: boolean;
  usePeerFeedback: boolean;
  feedbackCount: number;
}

export const LoadingOverlayWithFeedback = ({ 
  isVisible, 
  usePeerFeedback, 
  feedbackCount 
}: LoadingOverlayWithFeedbackProps) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="p-8 text-center max-w-md mx-4">
        <div className="space-y-4">
          <div className="bg-primary/10 rounded-full p-4 w-16 h-16 mx-auto flex items-center justify-center">
            <div className="animate-spin text-2xl">✨</div>
          </div>
          
          {usePeerFeedback && feedbackCount > 0 ? (
            <>
              <h3 className="text-xl font-semibold">Crafting Your Story with Peer Insights...</h3>
              <div className="flex items-center justify-center gap-2 text-primary">
                <Users className="h-4 w-4" />
                <p className="text-sm">Incorporating feedback from {feedbackCount} {feedbackCount === 1 ? 'person' : 'people'}</p>
              </div>
              <p className="text-muted-foreground">Blending your input with authentic peer perspectives</p>
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold">Crafting Your Story...</h3>
              <p className="text-muted-foreground">Turning notes into narrative</p>
            </>
          )}
          
          <div className="flex justify-center space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </Card>
    </div>
  );
};