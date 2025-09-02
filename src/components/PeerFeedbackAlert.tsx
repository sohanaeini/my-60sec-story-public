import { Alert, AlertDescription } from "@/components/ui/alert";
import { Users } from "lucide-react";

interface PeerFeedbackAlertProps {
  show: boolean;
  count: number;
}

export const PeerFeedbackAlert = ({ show, count }: PeerFeedbackAlertProps) => {
  if (!show || count === 0) return null;

  return (
    <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      <AlertDescription className="text-blue-700 dark:text-blue-300">
        <strong>Enhanced with peer insights:</strong> Your story will incorporate feedback from {count} {count === 1 ? 'person' : 'people'} to make it more authentic and compelling.
      </AlertDescription>
    </Alert>
  );
};