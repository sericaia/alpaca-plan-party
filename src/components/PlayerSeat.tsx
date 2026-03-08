import { Participant } from "@/lib/websocket";
import { PokerCard } from "./PokerCard";
import { cn } from "@/lib/utils";
import { Crown } from "lucide-react";

interface PlayerSeatProps {
  participant: Participant;
  revealed: boolean;
  isMe: boolean;
}

export function PlayerSeat({ participant, revealed, isMe }: PlayerSeatProps) {
  const hasVoted = participant.vote !== null;

  return (
    <div className={cn(
      "flex flex-col items-center gap-2 p-3 rounded-xl transition-all",
      isMe && "bg-secondary/50"
    )}>
      {/* Card area */}
      <div className="h-16 flex items-end">
        {hasVoted ? (
          revealed && participant.vote !== "hidden" ? (
            <PokerCard value={participant.vote!} size="sm" />
          ) : (
            <PokerCard value="" faceDown size="sm" />
          )
        ) : (
          <div className="w-12 h-16 rounded-lg border-2 border-dashed border-border/40 flex items-center justify-center text-muted-foreground text-xs">
            ...
          </div>
        )}
      </div>

      {/* Name */}
      <div className="flex items-center gap-1">
        {participant.isHost && <Crown className="w-3.5 h-3.5 text-primary" />}
        <span className={cn(
          "text-sm font-semibold truncate max-w-[80px]",
          isMe ? "text-primary" : "text-foreground"
        )}>
          {participant.name}{isMe ? " (you)" : ""}
        </span>
      </div>

      {/* Vote indicator */}
      <div className={cn(
        "w-2 h-2 rounded-full",
        hasVoted ? "bg-accent" : "bg-border"
      )} />
    </div>
  );
}
