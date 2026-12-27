import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from 'socket.io';
import { config } from './config.js';
import { registerRoomEvents } from './rooms.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

io.on('connection', (socket) => registerRoomEvents(io, socket));

// In production this server also sends the built web pages (made by "npm run build").
// While developing, Vite serves them on port 5174 instead.
const dist = fileURLToPath(new URL('../client/dist', import.meta.url));
app.use(express.static(dist));
app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: dist }));

httpServer.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
