const express = require('express');
const http = require('http');
const { Server } = require('socket.io'); // Corrected from server.io
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('New connection established:', socket.id);

    // 1. Listen for a new user joining
    socket.on('user joined', (username) => {
        socket.broadcast.emit('chat message', {
            user: 'System',
            text: `${username} has joined the chat`,
            isSystem: true
        });
    });

    // 2. Listen for chat messages
    socket.on('chat message', (data) => {
        io.emit('chat message', data);
    });

    // 3. Listen for "typing" event
    socket.on('typing', (username) => {
        socket.broadcast.emit('user typing', username);
    });

    // 4. Listen for "stop typing" event
    socket.on('stop typing', () => {
        socket.broadcast.emit('user stop typing');
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});