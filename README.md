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

You only need **one** ngrok tunnel for the frontend — WebSocket traffic is automatically proxied through the Vite dev server via the `/ws` path.

```sh
ngrok http 8080
```

Then create a `.env` file in the project root so Vite allows the ngrok host:

```env
VITE_ALLOWED_HOST=your-tunnel-id.ngrok-free.app
```

> Replace with the actual hostname from ngrok's output. Updating the `.env` file should automatically re-load the server

Share the ngrok URL with your teammates — both the app and WebSocket connections go through the same tunnel.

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
