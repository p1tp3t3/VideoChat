import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
import { config } from './config.js';
import { registerRoomEvents } from './rooms.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

io.on('connection', (socket) => registerRoomEvents(io, socket));

httpServer.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
