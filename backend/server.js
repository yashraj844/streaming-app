const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // For development, allow all origins
    methods: ['GET', 'POST']
  }
});

// In-memory room state
// Format: { roomId: { users: [{ id, username }], hostId: 'socketId', videoUrl: 'url' } }
const rooms = {};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', ({ roomId, username }) => {
    socket.join(roomId);
    
    if (!rooms[roomId]) {
      rooms[roomId] = { users: [], hostId: socket.id, videoUrl: '' };
    }
    
    // Check if user is already in the room (reconnection safety)
    const existingUserIndex = rooms[roomId].users.findIndex(u => u.id === socket.id);
    if (existingUserIndex === -1) {
      rooms[roomId].users.push({ id: socket.id, username });
    } else {
      rooms[roomId].users[existingUserIndex].username = username;
    }

    // Assign host if host left previously and room is empty of a host
    if (!rooms[roomId].users.find(u => u.id === rooms[roomId].hostId)) {
       rooms[roomId].hostId = socket.id;
    }

    // Notify room of the updated user list
    io.to(roomId).emit('room-users', {
      users: rooms[roomId].users,
      hostId: rooms[roomId].hostId,
      videoUrl: rooms[roomId].videoUrl
    });

    // Request the host to send a sync-time event so the new user gets the current time
    if (rooms[roomId].hostId) {
      io.to(rooms[roomId].hostId).emit('request-sync');
    }

    console.log(`${username} (${socket.id}) joined room: ${roomId}`);
  });

  // Video URL event
  socket.on('set-video-url', ({ roomId, url }) => {
    if (rooms[roomId]) {
      rooms[roomId].videoUrl = url;
      io.to(roomId).emit('video-url-updated', url);
    }
  });

  // Video Synchronization Events
  socket.on('play', ({ roomId, currentTime }) => {
    socket.to(roomId).emit('play', { currentTime, senderId: socket.id });
  });

  socket.on('pause', ({ roomId, currentTime }) => {
    socket.to(roomId).emit('pause', { currentTime, senderId: socket.id });
  });

  socket.on('seek', ({ roomId, currentTime }) => {
    socket.to(roomId).emit('seek', { currentTime, senderId: socket.id });
  });

  socket.on('sync-time', ({ roomId, currentTime, paused }) => {
    if (rooms[roomId] && rooms[roomId].hostId === socket.id) {
      socket.to(roomId).emit('sync-time', { currentTime, paused });
    }
  });

  // Chat & Reactions
  socket.on('chat-message', ({ roomId, username, text }) => {
    io.to(roomId).emit('chat-message', {
      id: Date.now().toString(),
      username,
      text,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('reaction', ({ roomId, reaction, username }) => {
    io.to(roomId).emit('reaction', {
      id: Date.now().toString() + Math.random(),
      reaction,
      username
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    for (const roomId in rooms) {
      const room = rooms[roomId];
      const userIndex = room.users.findIndex(u => u.id === socket.id);
      
      if (userIndex !== -1) {
        room.users.splice(userIndex, 1);
        
        if (room.users.length === 0) {
          delete rooms[roomId];
        } else {
          if (room.hostId === socket.id) {
            room.hostId = room.users[0].id;
          }
          io.to(roomId).emit('room-users', {
            users: room.users,
            hostId: room.hostId,
            videoUrl: room.videoUrl
          });
        }
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
