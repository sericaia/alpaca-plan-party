import { useCallback, useEffect, useRef, useState } from "react";

export interface Participant {
  id: string;
  name: string;
  vote: string | null;
  isHost: boolean;
}

export interface Ticket {
  id: string;
  title: string | null;
  link: string | null;
}

export interface RoomState {
  roomId: string;
  participants: Participant[];
  tickets: Ticket[];
  currentTicketIndex: number;
  currentTicket: Ticket | null;
  revealed: boolean;
  hostId: string | null;
  average: number | null;
}

export interface HostClaimRequest {
  fromId: string;
  fromName: string;
}

function getWsUrl() {
  if (import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/ws`;
}

const WS_URL = getWsUrl();

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [hostClaimRequest, setHostClaimRequest] = useState<HostClaimRequest | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(connect, 2000);
    };
    ws.onerror = () => ws.close();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      switch (msg.type) {
        case "connected":
          setPlayerId(msg.playerId);
          break;
        case "joined":
          setRoomId(msg.roomId);
          break;
        case "state-update":
          setRoomState(msg);
          break;
        case "host-claim-request":
          setHostClaimRequest({ fromId: msg.fromId, fromName: msg.fromName });
          break;
      }
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const send = useCallback((msg: Record<string, unknown>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const joinRoom = useCallback((name: string) => send({ type: "join", name }), [send]);
  const vote = useCallback((value: string) => send({ type: "vote", value }), [send]);
  const reveal = useCallback(() => send({ type: "reveal" }), [send]);
  const reset = useCallback(() => send({ type: "reset" }), [send]);
  const nextTicket = useCallback(() => send({ type: "next-ticket" }), [send]);
  const selectTicket = useCallback((index: number) => send({ type: "select-ticket", index }), [send]);
  const addTicket = useCallback((title: string, link: string) => send({ type: "add-ticket", title, link }), [send]);
  const importTickets = useCallback((tickets: { title: string; link: string }[]) => send({ type: "import-tickets", tickets }), [send]);
  const removeTicket = useCallback((ticketId: string) => send({ type: "remove-ticket", ticketId }), [send]);
  const claimHost = useCallback(() => send({ type: "claim-host" }), [send]);
  const confirmHostTransfer = useCallback((toId: string, approved: boolean) => send({ type: "confirm-host-transfer", toId, approved }), [send]);
  const updateName = useCallback((name: string) => send({ type: "update-name", name }), [send]);

  return {
    connected,
    playerId,
    roomState,
    roomId,
    hostClaimRequest,
    setHostClaimRequest,
    joinRoom,
    vote,
    reveal,
    reset,
    nextTicket,
    selectTicket,
    addTicket,
    removeTicket,
    importTickets,
    claimHost,
    confirmHostTransfer,
    updateName,
  };
}
