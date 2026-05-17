import { io } from 'socket.io-client';

// Connect to the backend server.
// For local development, assume it runs on port 5000.
// In production, this can be an environment variable or relative path.
const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: false // We connect manually when needed
});
