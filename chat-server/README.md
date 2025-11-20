# Chat Server

Socket.IO server for real-time chat functionality.

## Setup

1. Install dependencies:
```bash
cd chat-server
npm install
```

2. Create a `.env` file (or use environment variables):
```env
MONGODB_URI=mongodb+srv://your-connection-string
CHAT_SERVER_PORT=4000
NEXT_PUBLIC_URL=http://localhost:3000
```

3. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Environment Variables

- `MONGODB_URI`: MongoDB connection string (required)
- `CHAT_SERVER_PORT`: Port for the chat server (default: 4000)
- `NEXT_PUBLIC_URL`: URL of your Next.js frontend (default: http://localhost:3000)

## API Endpoints

- `GET /messages/:roomId` - Get messages for a room
- `POST /messages/:roomId/read` - Mark messages as read
- `GET /health` - Health check endpoint

## Socket.IO Events

### Client → Server
- `join_room` - Join a chat room
- `leave_room` - Leave a chat room
- `send_message` - Send a message
- `typing` - Send typing indicator
- `mark_read` - Mark messages as read

### Server → Client
- `receive_message` - Receive a new message
- `typing` - Receive typing indicator
- `messages_read` - Notify that messages were read
- `user_joined` - Notify that a user joined the room

