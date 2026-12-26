# TerraForge Multiplayer — Free Cloud Relay Server

This is a lightweight Node.js WebSocket relay server (`server.js`) that connects TerraForge players across devices (Android, Windows, browser) using their 8-digit room code.

## Deploy for free on Render.com (no credit card required)
1. Push this folder (`terraforge-server`) to a GitHub repository.
2. Sign in to https://render.com and click **New → Web Service**.
3. Connect the GitHub repository. Render will detect `render.yaml` automatically (or use **Build Command:** `npm install`, **Start Command:** `npm start`, **Plan:** `Free`).
4. Once deployed, Render gives you a free HTTPS/WSS URL like:
   `https://terraforge-multiplayer-relay.onrender.com`
   Its WebSocket URL is:
   `wss://terraforge-multiplayer-relay.onrender.com`

## Run locally
```bash
npm install
npm start
```
Then open `http://localhost:3000` in a browser.
