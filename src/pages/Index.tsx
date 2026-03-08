import { useState, useEffect } from "react";
import { useWebSocket } from "@/lib/websocket";
import { Room } from "@/components/Room";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Index = () => {
  const ws = useWebSocket();
  const [name, setName] = useState("");
  const [joinRoomId, setJoinRoomId] = useState("");
  const [joined, setJoined] = useState(false);

  // Auto-detect room from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const room = params.get("room");
    if (room) setJoinRoomId(room);
  }, []);

  const handleJoin = () => {
    if (!name.trim()) return;
    ws.joinRoom(joinRoomId || "", name.trim());
    setJoined(true);
  };

  // Once joined and we have room state, show the room
  if (joined && ws.roomState) {
    return <Room ws={ws} />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <span className="text-6xl block">🦙</span>
          <h1 className="text-3xl font-display font-bold text-foreground">Alpaca Poker</h1>
          <p className="text-muted-foreground">Planning poker with a fluffy twist</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Your name</label>
            <Input
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Room code (optional)</label>
            <Input
              placeholder="Leave empty to create a new room"
              value={joinRoomId}
              onChange={(e) => setJoinRoomId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
          </div>

          <Button onClick={handleJoin} disabled={!name.trim() || !ws.connected} className="w-full font-display text-lg h-12">
            {joinRoomId ? "Join Room" : "Create Room"}
          </Button>

          {!ws.connected && (
            <p className="text-sm text-destructive text-center">
              ⚠️ Not connected to server. Make sure the WebSocket server is running.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
