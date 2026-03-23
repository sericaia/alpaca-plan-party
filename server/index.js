const { WebSocketServer } = require("ws");
const { randomUUID } = require("crypto");
const uuidv4 = randomUUID;

const PORT = process.env.PORT || 3001;
const wss = new WebSocketServer({ port: PORT });

// In-memory state
const rooms = new Map();

function createRoom(roomId) {
  return {
    id: roomId,
    participants: new Map(),
    tickets: [],
    currentTicketIndex: 0,
    revealed: false,
    hostId: null,
  };
}

function getRoomState(room) {
  const participants = [];
  room.participants.forEach((p, id) => {
    participants.push({
      id,
      name: p.name,
      vote: room.revealed ? p.vote : p.vote !== null ? "hidden" : null,
      isHost: room.hostId === id,
    });
  });

  const currentTicket = room.tickets[room.currentTicketIndex] || null;

  let average = null;
  if (room.revealed) {
    const votes = participants
      .map((p) => p.vote)
      .filter((v) => v !== null && v !== "hidden" && v !== "?" && v !== "☕");
    if (votes.length > 0) {
      const numVotes = votes.map(Number).filter((n) => !isNaN(n));
      if (numVotes.length > 0) {
        average = Math.round((numVotes.reduce((a, b) => a + b, 0) / numVotes.length) * 10) / 10;
      }
    }
  }

  return {
    type: "state-update",
    roomId: room.id,
    participants,
    tickets: room.tickets,
    currentTicketIndex: room.currentTicketIndex,
    currentTicket,
    revealed: room.revealed,
    hostId: room.hostId,
    average,
  };
}

function broadcast(room, message) {
  const data = JSON.stringify(message);
  room.participants.forEach((p) => {
    if (p.ws.readyState === 1) {
      p.ws.send(data);
    }
  });
}

wss.on("connection", (ws) => {
  let playerId = uuidv4();
  let currentRoom = null;

  ws.send(JSON.stringify({ type: "connected", playerId }));

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    switch (msg.type) {
      case "join": {
        const roomId = "alpaca";
        if (!rooms.has(roomId)) {
          rooms.set(roomId, createRoom(roomId));
        }
        const room = rooms.get(roomId);
        currentRoom = room;

        room.participants.set(playerId, {
          name: msg.name || "Alpaca",
          vote: null,
          ws,
        });

        if (room.hostId === null) {
          room.hostId = playerId;
        }

        ws.send(JSON.stringify({ type: "joined", roomId, playerId }));
        broadcast(room, getRoomState(room));
        break;
      }

      case "vote": {
        if (!currentRoom) return;
        const p = currentRoom.participants.get(playerId);
        if (p && !currentRoom.revealed) {
          p.vote = msg.value;
          broadcast(currentRoom, getRoomState(currentRoom));
        }
        break;
      }

      case "reveal": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        currentRoom.revealed = true;
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "reset": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        currentRoom.revealed = false;
        currentRoom.participants.forEach((p) => {
          p.vote = null;
        });
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "next-ticket": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        currentRoom.revealed = false;
        currentRoom.participants.forEach((p) => {
          p.vote = null;
        });
        if (currentRoom.currentTicketIndex < currentRoom.tickets.length - 1) {
          currentRoom.currentTicketIndex++;
        }
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "select-ticket": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        const idx = msg.index;
        if (idx >= 0 && idx < currentRoom.tickets.length) {
          currentRoom.currentTicketIndex = idx;
          currentRoom.revealed = false;
          currentRoom.participants.forEach((p) => {
            p.vote = null;
          });
          broadcast(currentRoom, getRoomState(currentRoom));
        }
        break;
      }

      case "add-ticket": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        const title = (msg.title || "").trim();
        const link = (msg.link || "").trim();
        if (!title && !link) return;
        currentRoom.tickets.push({
          id: uuidv4(),
          title: title || null,
          link: link || null,
        });
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "add-tickets": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        const items = msg.tickets;
        if (!Array.isArray(items) || items.length === 0) return;
        for (const item of items) {
          const t = (item.title || "").trim();
          const l = (item.link || "").trim();
          if (!t && !l) continue;
          currentRoom.tickets.push({
            id: uuidv4(),
            title: t || null,
            link: l || null,
          });
        }
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "remove-ticket": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        const ticketIdx = currentRoom.tickets.findIndex((t) => t.id === msg.ticketId);
        if (ticketIdx !== -1) {
          currentRoom.tickets.splice(ticketIdx, 1);
          if (currentRoom.currentTicketIndex >= currentRoom.tickets.length) {
            currentRoom.currentTicketIndex = Math.max(0, currentRoom.tickets.length - 1);
          }
          broadcast(currentRoom, getRoomState(currentRoom));
        }
        break;
      }

      case "claim-host": {
        if (!currentRoom) return;
        // Notify current host
        const currentHost = currentRoom.participants.get(currentRoom.hostId);
        if (currentHost && currentHost.ws.readyState === 1) {
          currentHost.ws.send(
            JSON.stringify({
              type: "host-claim-request",
              fromId: playerId,
              fromName: currentRoom.participants.get(playerId)?.name || "Unknown",
            })
          );
        } else {
          // No active host, just grant it
          currentRoom.hostId = playerId;
          broadcast(currentRoom, getRoomState(currentRoom));
        }
        break;
      }

      case "confirm-host-transfer": {
        if (!currentRoom || currentRoom.hostId !== playerId) return;
        if (msg.approved && currentRoom.participants.has(msg.toId)) {
          currentRoom.hostId = msg.toId;
        }
        broadcast(currentRoom, getRoomState(currentRoom));
        break;
      }

      case "update-name": {
        if (!currentRoom) return;
        const participant = currentRoom.participants.get(playerId);
        if (participant) {
          participant.name = msg.name || "Alpaca";
          broadcast(currentRoom, getRoomState(currentRoom));
        }
        break;
      }
    }
  });

  ws.on("close", () => {
    if (currentRoom) {
      currentRoom.participants.delete(playerId);
      if (currentRoom.hostId === playerId) {
        // Transfer host to next participant
        const next = currentRoom.participants.keys().next().value;
        currentRoom.hostId = next || null;
      }
      if (currentRoom.participants.size === 0) {
        rooms.delete(currentRoom.id);
      } else {
        broadcast(currentRoom, getRoomState(currentRoom));
      }
    }
  });
});

console.log(`🦙 Alpaca Planning Poker server running on ws://localhost:${PORT}`);
