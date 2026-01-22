import { io } from 'socket.io-client';

const SOCKET_URL = "http://localhost:8000"; // Adjust based on your backend port

export const socket = io(SOCKET_URL, {
    autoConnect: false
});
