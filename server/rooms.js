import { randomUUID } from 'node:crypto';

// Everyone sends video directly to everyone else, so big rooms get slow.
const MAX_PEOPLE = 6;

const clean = (value, maxLength) => (typeof value === 'string' ? value.trim().slice(0, maxLength) : '');

export function registerRoomEvents(io, socket) {
  // A browser asks to enter a room. Reply with the people already there.
  socket.on('join', (data, reply) => {
    if (typeof reply !== 'function') return;
    if (socket.data.room) return reply({ error: 'You are already in a room.' });

    const name = clean(data?.name, 50);
    const roomName = clean(data?.room, 100);
    if (!name || !roomName) return reply({ error: 'A name and a room are required.' });

    const room = `room:${roomName}`;
    const ids = [...(io.sockets.adapter.rooms.get(room) ?? [])];
    if (ids.length >= MAX_PEOPLE) return reply({ error: `This room is full (${MAX_PEOPLE} people).` });

    socket.data.name = name;
    socket.data.room = room;
    socket.join(room);
    socket.to(room).emit('peer-joined', { id: socket.id, name });
    reply({ peers: ids.map((id) => ({ id, name: io.sockets.sockets.get(id).data.name })) });
  });

  // Pass WebRTC connection details to one other person in the same room.
  socket.on('signal', (data) => {
    const target = io.sockets.sockets.get(data?.to);
    if (!socket.data.room || target?.data.room !== socket.data.room) return;
    target.emit('signal', { from: socket.id, description: data.description, candidate: data.candidate });
  });

  socket.on('chat', (value) => {
    const text = clean(value, 1000);
    if (!socket.data.room || !text) return;
    io.to(socket.data.room).emit('chat', { id: randomUUID(), name: socket.data.name, text });
  });

  // Runs when someone leaves, closes the tab or loses their connection.
  socket.on('disconnect', () => {
    if (socket.data.room) io.to(socket.data.room).emit('peer-left', socket.id);
  });
}
