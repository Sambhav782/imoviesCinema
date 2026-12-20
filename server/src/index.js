import 'dotenv/config';
import http from 'node:http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','),
    methods: ['GET', 'POST'],
  },
});

// Clients join a show-specific room to receive seat availability broadcasts.
io.on('connection', (socket) => {
  socket.on('show:join', (showId) => {
    if (typeof showId === 'string' && showId.length < 64) socket.join(showId);
  });

  socket.on('show:leave', (showId) => {
    if (typeof showId === 'string') socket.leave(showId);
  });
});

app.set('io', io);

try {
  // Start accepting HTTP traffic only after MongoDB is connected.
  await connectDB();
  server.listen(PORT, () => console.log(`iMovies API listening on ${PORT}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}