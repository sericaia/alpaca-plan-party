import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { HostClaimRequest } from "@/lib/websocket";

interface ClaimHostModalProps {
  request: HostClaimRequest | null;
  onConfirm: (toId: string, approved: boolean) => void;
  onClose: () => void;
}

export function ClaimHostModal({ request, onConfirm, onClose }: ClaimHostModalProps) {
  if (!request) return null;

  return (
    <AlertDialog open={!!request} onOpenChange={() => onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display">🦙 Host Transfer Request</AlertDialogTitle>
          <AlertDialogDescription>
            <strong>{request.fromName}</strong> wants to become the host. Do you want to transfer host privileges?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => { onConfirm(request.fromId, false); onClose(); }}>
            Decline
          </AlertDialogCancel>
          <AlertDialogAction onClick={() => { onConfirm(request.fromId, true); onClose(); }}>
            Transfer Host
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
