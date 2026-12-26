const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const GAME_HTML_PATH = path.join(__dirname, 'terraforge_multiplayer.html');

// roomCode -> Set<WebSocket>
const rooms = new Map();

function joinRoom(ws, room) {
  const code = String(room || '').replace(/\s+/g, '').slice(0, 16);
  if (!code) return;
  if (ws._room && ws._room !== code) leaveRoom(ws);
  ws._room = code;
  if (!rooms.has(code)) rooms.set(code, new Set());
  rooms.get(code).add(ws);
}

function leaveRoom(ws) {
  const code = ws._room;
  if (!code) return;
  const set = rooms.get(code);
  if (set) {
    set.delete(ws);
    if (set.size === 0) rooms.delete(code);
  }
  ws._room = null;
}

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }
  if (fs.existsSync(GAME_HTML_PATH)) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(GAME_HTML_PATH).pipe(res);
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('TerraForge Multiplayer Relay Server is running.');
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  ws._room = null;
  ws.isAlive = true;

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'join' && msg.room) {
      joinRoom(ws, msg.room);
      return;
    }

    const room = msg.room ? String(msg.room).replace(/\s+/g, '').slice(0, 16) : ws._room;
    if (!room) return;
    if (ws._room !== room) joinRoom(ws, room);

    const peers = rooms.get(room);
    if (!peers) return;
    const payload = JSON.stringify(msg);
    for (const client of peers) {
      if (client !== ws && client.readyState === 1) {
        client.send(payload);
      }
    }
  });

  ws.on('close', () => leaveRoom(ws));
  ws.on('error', () => leaveRoom(ws));
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

wss.on('close', () => clearInterval(heartbeat));

server.listen(PORT, () => {
  console.log(`TerraForge relay server listening on port ${PORT}`);
});
