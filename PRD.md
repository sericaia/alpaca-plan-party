# Alpaca Planning Poker — Product Requirements Document

## Overview

**Alpaca Planning Poker** is a real-time planning poker application with an alpaca theme. It allows distributed teams to estimate work items using Fibonacci-based story points through a fun, collaborative voting experience.

## Core Concepts

### Rooms
- Users create or join rooms via a short room code
- Room state is ephemeral (in-memory on the server)
- Shareable via URL: `https://your-domain.com?room=ROOM_CODE`
- When shared via ngrok, teammates can join from anywhere

### Participants
- Each participant picks a display name on join
- First participant becomes the **host** automatically
- All participants can vote; only the host can control the session

### Host
- Controls voting flow: reveal, reset, next ticket
- Manages the ticket backlog (add/remove/select tickets)
- Other participants can **claim host** — this triggers a confirmation modal for the current host
- If the host disconnects, host transfers to the next participant

## Features

### Voting
- **Fibonacci cards**: 1, 2, 3, 5, 8, 13, 21
- **Special cards**: ☕ (break) and ? (unsure)
- Votes are **secret** until the host reveals them
- After reveal, the **average** of numeric votes is displayed
- Card design follows UNO-style with alpaca life stages:
  - **1** → Baby alpaca with baby bottle 🍼
  - **2** → Toddler alpaca 🧒
  - **3** → Young alpaca with backpack 🎒
  - **5** → Adult alpaca 🦙
  - **8** → Business alpaca 💼
  - **13** → Royal alpaca 👑
  - **21** → Elder alpaca with whiskey 🥃

### Tickets
- Host can add tickets with:
  - **Title** (optional)
  - **Linear link** (optional)
  - At least one field is required
- Tickets appear in a sidebar list
- Host can select, reorder (by clicking), or remove tickets
- Current ticket is highlighted and shown in the header

### Host Transfer
- Any non-host participant can click "Claim Host"
- The current host receives a confirmation dialog
- Host can approve or decline the transfer
- If the current host is disconnected, claiming automatically succeeds

## Technical Architecture

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** with custom alpaca-themed design tokens
- **shadcn/ui** components
- WebSocket client with auto-reconnect
- URL-based room detection (`?room=CODE`)

### Backend
- **Node.js** WebSocket server using the `ws` library
- Stateless (all state in memory — rooms, votes, participants)
- No database required
- No authentication required

### Communication Protocol (WebSocket Messages)

**Client → Server:**
| Message | Fields | Description |
|---------|--------|-------------|
| `join` | `roomId?, name` | Join/create a room |
| `vote` | `value` | Cast a vote |
| `reveal` | — | Reveal all votes (host only) |
| `reset` | — | Reset votes (host only) |
| `next-ticket` | — | Move to next ticket (host only) |
| `select-ticket` | `index` | Select a specific ticket (host only) |
| `add-ticket` | `title?, link?` | Add a ticket (host only) |
| `remove-ticket` | `ticketId` | Remove a ticket (host only) |
| `claim-host` | — | Request host transfer |
| `confirm-host-transfer` | `toId, approved` | Approve/decline transfer (host only) |
| `update-name` | `name` | Change display name |

**Server → Client:**
| Message | Description |
|---------|-------------|
| `connected` | Initial connection with `playerId` |
| `joined` | Confirmation with `roomId` |
| `state-update` | Full room state broadcast |
| `host-claim-request` | Host transfer request notification |

## Design

### Theme
- Warm, earthy color palette (browns, ambers, greens)
- Fredoka display font + Nunito body font
- Card colors follow UNO-style bold palette
- Each Fibonacci value has a unique card color

### Layout
- Sidebar: ticket backlog, room info, host controls
- Main area: virtual poker table with player seats
- Bottom: card hand for voting
- Responsive for desktop use (primary target)
