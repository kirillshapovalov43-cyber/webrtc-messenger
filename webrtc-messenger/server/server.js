const WebSocket = require('ws');
const express = require('express'); // добавим express для health-check

const app = express();
const port = process.env.PORT || 8080;

// Health check для Render
app.get('/', (req, res) => {
  res.send('WebRTC Signaling Server is running');
});

const server = app.listen(port, () => {
  console.log(`HTTP server running on port ${port}`);
});

const wss = new WebSocket.Server({ server });

console.log('WebSocket signaling server ready');

const clients = new Map();

wss.on('connection', (ws) => {
  const id = Date.now().toString();
  clients.set(id, ws);
  ws.send(JSON.stringify({ type: 'id', id }));

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.to && clients.has(data.to)) {
        clients.get(data.to).send(JSON.stringify({ ...data, from: id }));
      }
    } catch (e) {
      console.error('Invalid message:', e);
    }
  });

  ws.on('close', () => {
    clients.delete(id);
  });
});