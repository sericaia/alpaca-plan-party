# 🦙 Alpaca Planning Poker

> ⚠️ **Disclaimer:** This project was fully vibe-coded and the code has not been reviewed. It is meant solely for use during refinement sessions — use at your own risk!

A real-time planning poker app with an alpaca theme. Run it locally and share with your team via ngrok.

## Quick Start

### Prerequisites
- **Node.js** 18+ and **npm**
- **ngrok** ([install here](https://ngrok.com/download))

### 1. Install dependencies

```sh
# Install frontend dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..
```

### 2. Start the WebSocket server

```sh
cd server
npm start
```

The server runs on `ws://localhost:3001` by default.

### 3. Start the frontend

In a separate terminal:

```sh
npm run dev
```

The app runs on `http://localhost:8080`.

### 4. Share with your team via ngrok

You need **two** ngrok tunnels — one for the frontend, one for the WebSocket server.

**Terminal 1 — Tunnel the frontend:**
```sh
ngrok http 8080
```

**Terminal 2 — Tunnel the WebSocket server:**
```sh
ngrok http 3001
```

Then set the WebSocket URL for the frontend to use the ngrok tunnel. Create a `.env` file in the project root:

```env
VITE_WS_URL=wss://your-ws-tunnel.ngrok-free.app
```

> Replace `your-ws-tunnel.ngrok-free.app` with the actual ngrok URL for port 3001.

Restart the frontend (`npm run dev`), then share the ngrok URL for port 8080 with your teammates.

### Alternative: Single ngrok tunnel with paid plan

If you have an ngrok paid plan, you can use a config file to run both tunnels:

```yaml
# ngrok.yml
tunnels:
  frontend:
    addr: 8080
    proto: http
  websocket:
    addr: 3001
    proto: http
```

```sh
ngrok start --all --config ngrok.yml
```

## How It Works

1. **Create a room** — Enter your name and click "Create Room"
2. **Share the link** — Copy the room link and send it to your team
3. **Add tickets** — The host adds tickets with titles and/or Linear links
4. **Vote** — Everyone picks a Fibonacci card (votes are secret)
5. **Reveal** — The host clicks "Reveal Cards" to show all votes and the average
6. **Next ticket** — Reset and move on

## Features

- 🃏 Fibonacci voting: 1, 2, 3, 5, 8, 13, 21 + ☕ and ?
- 🦙 Alpaca-themed UNO-style cards
- 👑 Host controls with claimable host transfer
- 🔗 Linear ticket links
- ⚡ Real-time WebSocket sync
- 📊 Auto-calculated vote averages

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend:** Node.js, ws (WebSocket library)
- **No database** — all state is in-memory (ephemeral rooms)
