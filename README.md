# SSE vs WebSocket Demo 🔄

A beginner-friendly Node.js project demonstrating **Server-Sent Events (SSE)** and **WebSockets** for real-time communication.

## 📌 Overview

This project shows how to implement both SSE and WebSocket endpoints on the same Express/Node.js server with a simple HTML client that connects to both simultaneously.

### Key Differences

| Feature | SSE | WebSocket |
|---------|-----|-----------|
| **Direction** | Server → Client (one-way) | Bi-directional |
| **Protocol** | HTTP | TCP (upgraded from HTTP) |
| **Auto-reconnect** | Built-in | Manual |
| **Latency** | Higher (polling) | Lower (persistent) |
| **Use Case** | Notifications, feeds | Chat, collaboration, gaming |
| **Complexity** | Simple | Moderate |

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm

### Installation

```bash
# Navigate to the project directory
cd sseVSws

# Install dependencies
npm install

# Start the server
npm start
# or: node server.js
```

The server will start on **http://localhost:3000**

### Usage

1. Open your browser to `http://localhost:3000`
2. Click "Connect SSE" to start receiving SSE messages
3. Click "Connect WebSocket" to start the WebSocket connection
4. Send messages via the WebSocket input field (visible when connected)
5. Watch both connections receive messages from the server

## 📁 Project Structure

```
sseVSws/
├── package.json           # Dependencies and scripts
├── server.js             # Main server with SSE & WebSocket endpoints
└── public/
    └── index.html        # Client page with SSE and WebSocket implementations
```

## 🔧 How It Works

### Server (server.js)

#### SSE Endpoint: `/sse`
- **Headers**: Sets proper SSE headers (`Content-Type: text/event-stream`, etc.)
- **Message Flow**: Sends JSON-formatted messages every 2 seconds
- **Auto-reconnect**: Handled by browser's EventSource API
- **Use**: `new EventSource('/sse')`

```javascript
// Example SSE message format
data: {"type":"update","data":"0.1234","timestamp":"2026-04-06T..."}
```

#### WebSocket Endpoint: `ws://localhost:3000`
- **Bi-directional**: Server and clients can both send/receive
- **Broadcasting**: Server broadcasts to all connected clients
- **Message Flow**: Sends JSON messages every 2 seconds + handles client messages
- **Use**: `new WebSocket('ws://localhost:3000')`

```javascript
// Example WebSocket message format
{"type":"update","data":"0.5678","timestamp":"2026-04-06:...","connectedClients":2}
```

### Client (index.html)

**SSE Implementation:**
- Uses `EventSource` API (EventSource is read-only)
- Listens to server messages automatically
- Displays received messages in real-time
- Shows connection status and message count

**WebSocket Implementation:**
- Uses `WebSocket` API
- Can both send and receive messages
- Allows user input to send custom messages
- Displays client count and connection status
- Handles reconnection manually

## 📊 Endpoints

| Endpoint | Method | Type | Description |
|----------|--------|------|-------------|
| `/` | GET | HTTP | Serves the main HTML page |
| `/sse` | GET | HTTP | Server-Sent Events stream |
| `/ws` | - | WebSocket | WebSocket connection |
| `/health` | GET | HTTP | Health check endpoint |

## 💡 Learning Points

### SSE Advantages
- ✅ Simple to implement (just text streams)
- ✅ Works with HTTP/1.1 and HTTP/2
- ✅ Automatic reconnection
- ✅ Lower overhead than polling
- ✅ Built-in JavaScript API (EventSource)

### SSE Disadvantages
- ❌ One-directional only (client can't send to server)
- ❌ Text messages only (binary data requires encoding)
- ❌ No built-in multiplexing

### WebSocket Advantages
- ✅ True bi-directional communication
- ✅ Lower latency
- ✅ Binary support
- ✅ Better for interactive applications
- ✅ Full-duplex (simultaneous send/receive)

### WebSocket Disadvantages
- ❌ More complex implementation
- ❌ Requires more server resources
- ❌ No automatic reconnection (must implement)
- ❌ Firewall/proxy compatibility issues in some cases

## 🧪 Testing

### Using curl to test SSE:
```bash
curl -N http://localhost:3000/sse
```

### Using wscat to test WebSocket:
```bash
# Install wscat globally
npm install -g wscat

# Connect to WebSocket
wscat -c ws://localhost:3000

# Type a message and press Enter
```

## 🔍 Server Logs

When you run the server, you'll see:
- SSE client connections/disconnections
- WebSocket client connections/disconnections
- Total active client counts
- Received messages from WebSocket clients

Example:
```
[SSE] New client connected
[WebSocket] New client connected. Total clients: 1
[WebSocket] Received message: { message: 'Hello!' }
[WebSocket] Client disconnected. Total clients: 0
```

## 📝 Code Comments

The code is heavily commented to explain:
- SSE vs WebSocket differences
- Header requirements for SSE
- Event handling patterns
- Message broadcasting logic
- Client-side API usage

## 🛠️ Customization

### Change message interval:
In `server.js`, look for `setInterval(() => {...}, 2000)` and change `2000` to your desired milliseconds.

### Change port:
```bash
PORT=8080 node server.js
```

### Add custom SSE events:
SSE supports event types. Modify the server to send:
```javascript
res.write(`event: myEvent\ndata: ${JSON.stringify(data)}\n\n`);
```

Then on the client:
```javascript
eventSource.addEventListener('myEvent', (e) => {...});
```

## 📦 Dependencies

- **express** (v4.18.2): HTTP web framework
- **ws** (v8.13.0): WebSocket implementation

These are minimal, production-ready libraries.

## 🚀 Deployment

This project can be deployed to:
- **Heroku**: `git push heroku main`
- **Railway**: Connect GitHub repo
- **Replit**: Upload files directly
- **VPS**: `node server.js` with process manager (pm2)

### For production with pm2:
```bash
npm install -g pm2
pm2 start server.js --name "sse-ws-demo"
pm2 save
pm2 startup
```

## 🐛 Troubleshooting

**Q: WebSocket not connecting?**
- Check firewall allows WebSocket ports
- Ensure you're using `ws://` for HTTP or `wss://` for HTTPS

**Q: SSE showing many disconnections?**
- Proxies may timeout SSE connections
- Some browsers have timeouts; increase message frequency

**Q: High CPU usage?**
- Reduce message frequency
- Implement client-side throttling

## 📚 Resources

- [MDN: Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [MDN: WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [Express Documentation](https://expressjs.com/)
- [ws Package](https://github.com/websockets/ws)

## 📄 License

MIT

## 👨‍💻 Author

Created for learning and demonstration purposes.

---

**Happy Learning!** 🎓

Questions? Check the comments in `server.js` and `public/index.html` for detailed explanations.
