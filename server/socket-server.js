const { Server } = require('socket.io');
const http = require('http');

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Store active connections
const activeUsers = new Map(); // sessionId -> socketId
const userSockets = new Map(); // socketId -> {sessionId, conversationId}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins with session ID and mood
  socket.on('join', async ({ sessionId, conversationId }) => {
    activeUsers.set(sessionId, socket.id);
    userSockets.set(socket.id, { sessionId, conversationId });
    
    if (conversationId) {
      socket.join(conversationId);
      console.log(`User ${sessionId} joined conversation ${conversationId}`);
    }
  });

  // Send message
  socket.on('send-message', async (data) => {
    const { conversationId, senderId, message, sentiment } = data;
    const socketData = userSockets.get(socket.id);

    if (socketData && conversationId) {
      // Emit to all users in the conversation except sender
      socket.to(conversationId).emit('new-message', {
        senderId,
        message,
        sentiment,
        timestamp: new Date(),
      });
      
      console.log(`Message sent in conversation ${conversationId}`);
    }
  });

  // Typing indicator
  socket.on('typing', (data) => {
    const { conversationId } = data;
    const socketData = userSockets.get(socket.id);

    if (socketData && conversationId) {
      socket.to(conversationId).emit('user-typing', {
        isTyping: true,
      });
    }
  });

  socket.on('stop-typing', (data) => {
    const { conversationId } = data;
    const socketData = userSockets.get(socket.id);

    if (socketData && conversationId) {
      socket.to(conversationId).emit('user-typing', {
        isTyping: false,
      });
    }
  });

  // Leave conversation
  socket.on('leave-conversation', ({ conversationId }) => {
    socket.leave(conversationId);
    console.log(`User left conversation ${conversationId}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    const socketData = userSockets.get(socket.id);
    
    if (socketData) {
      activeUsers.delete(socketData.sessionId);
      userSockets.delete(socket.id);
      console.log('User disconnected:', socket.id);
    }
  });
});

const PORT = process.env.SOCKET_PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
