import { useWebSocket } from "@/lib/websocket";
import { PokerCard } from "./PokerCard";
import { PlayerSeat } from "./PlayerSeat";
import { TicketPanel } from "./TicketPanel";
import { ClaimHostModal } from "./ClaimHostModal";
import { Button } from "@/components/ui/button";
import { Eye, RotateCcw, SkipForward, Crown, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const FIBONACCI_VALUES = ["1", "2", "3", "5", "8", "13", "21", "☕", "?"];

interface RoomProps {
  ws: ReturnType<typeof useWebSocket>;
}

export function Room({ ws }: RoomProps) {
  const {
    playerId, roomState, roomId,
    hostClaimRequest, setHostClaimRequest,
    vote, reveal, reset, nextTicket,
    selectTicket, addTicket, removeTicket,
    claimHost, confirmHostTransfer,
  } = ws;

  if (!roomState || !playerId) return null;

  const isHost = roomState.hostId === playerId;
  const myVote = roomState.participants.find((p) => p.id === playerId)?.vote;
  const currentTicket = roomState.currentTicket;

  const copyLink = () => {
    const url = `${window.location.origin}?room=${roomId}`;
    navigator.clipboard.writeText(url);
    toast.success("Room link copied!");
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border p-4 flex flex-col gap-4 bg-sidebar shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🦙</span>
          <h1 className="font-display font-bold text-lg text-foreground">Alpaca Poker</h1>
        </div>

        <div className="flex items-center gap-2">
          <code className="text-xs bg-secondary px-2 py-1 rounded font-mono text-secondary-foreground flex-1 truncate">
            Room: {roomId}
          </code>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyLink}>
            <Copy className="w-3.5 h-3.5" />
          </Button>
        </div>

        <TicketPanel
          tickets={roomState.tickets}
          currentIndex={roomState.currentTicketIndex}
          isHost={isHost}
          onAddTicket={addTicket}
          onRemoveTicket={removeTicket}
          onSelectTicket={selectTicket}
        />

        <div className="mt-auto space-y-2">
          {!isHost && (
            <Button variant="outline" size="sm" className="w-full" onClick={claimHost}>
              <Crown className="w-4 h-4 mr-2" />
              Claim Host
            </Button>
          )}
          <p className="text-xs text-muted-foreground text-center">
            {roomState.participants.length} player{roomState.participants.length !== 1 ? "s" : ""} connected
          </p>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex-1 flex flex-col">
        {/* Current ticket header */}
        {currentTicket && (
          <div className="border-b border-border px-6 py-3 bg-card flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Voting on:</span>
            <span className="font-semibold text-foreground">{currentTicket.title || "Untitled"}</span>
            {currentTicket.link && (
              <a href={currentTicket.link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}

        {/* Table area */}
        <div className="flex-1 flex flex-col items-center justify-center gap-8 p-6">
          {/* Players around a table */}
          <div className="relative">
            {/* Virtual table */}
            <div className="w-80 h-44 rounded-[2rem] bg-accent/20 border-2 border-accent/30 flex items-center justify-center shadow-inner">
              {roomState.revealed && roomState.average !== null ? (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground font-medium">Average</p>
                  <p className="text-4xl font-display font-bold text-primary">{roomState.average}</p>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm font-medium">
                  {roomState.participants.filter((p) => p.vote !== null).length} / {roomState.participants.length} voted
                </p>
              )}
            </div>
          </div>

          {/* Players */}
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
            {roomState.participants.map((p) => (
              <PlayerSeat
                key={p.id}
                participant={p}
                revealed={roomState.revealed}
                isMe={p.id === playerId}
              />
            ))}
          </div>

          {/* Host controls */}
          {isHost && (
            <div className="flex gap-3">
              {!roomState.revealed ? (
                <Button onClick={reveal} size="lg" className="font-display">
                  <Eye className="w-5 h-5 mr-2" />
                  Reveal Cards
                </Button>
              ) : (
                <>
                  <Button onClick={reset} variant="outline" size="lg" className="font-display">
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Reset
                  </Button>
                  {roomState.tickets.length > 0 && roomState.currentTicketIndex < roomState.tickets.length - 1 && (
                    <Button onClick={nextTicket} size="lg" className="font-display">
                      <SkipForward className="w-5 h-5 mr-2" />
                      Next Ticket
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Card hand */}
        <div className="border-t border-border bg-card px-6 py-4">
          <div className="flex justify-center gap-2 flex-wrap">
            {FIBONACCI_VALUES.map((val) => (
              <PokerCard
                key={val}
                value={val}
                selected={myVote === val}
                onClick={() => vote(val)}
                size="md"
              />
            ))}
          </div>
        </div>
      </main>

      {/* Host claim modal */}
      <ClaimHostModal
        request={hostClaimRequest}
        onConfirm={confirmHostTransfer}
        onClose={() => setHostClaimRequest(null)}
      />
    </div>
  );
}
