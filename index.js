const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: process.env.PORT || 3000 });
const rooms = new Map();

wss.on('connection', ws => {
  let room = null;
  ws.on('message', raw => {
    const msg = raw.toString();
    if (msg.startsWith('JOIN:')) {
      room = msg.slice(5);
      if (!rooms.has(room)) rooms.set(room, new Set());
      rooms.get(room).add(ws);
      return;
    }
    if (room && rooms.has(room)) {
      for (const client of rooms.get(room)) {
        if (client !== ws && client.readyState === 1) client.send(msg);
      }
    }
  });
  ws.on('close', () => { if (room && rooms.has(room)) rooms.get(room).delete(ws); });
});
