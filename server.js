/**
 * SSE and WebSocket Demo Server
 * 
 * This server demonstrates two different approaches to real-time communication:
 * 
 * 1. Server-Sent Events (SSE) - `/sse`
 *    - One-directional: server to client
 *    - Uses HTTP protocol
 *    - Client connects via EventSource API
 *    - Good for notifications, updates, feed-like data
 * 
 * 2. WebSockets - `/ws` (WebSocket protocol)
 *    - Bi-directional: server and client can both send/receive
 *    - Uses TCP connection (upgraded from HTTP)
 *    - Client connects via WebSocket API
 *    - Good for chat, live collaboration, multiplayer games
 * 
 * Run: npm install && node server.js
 * Then visit http://localhost:3000
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Store all connected WebSocket clients
const wsClients = new Set();

// ============================================
// SERVER-SENT EVENTS (SSE) ENDPOINT
// ============================================

/**
 * SSE Endpoint: `/sse`
 * 
 * Characteristics:
 * - One-directional: server sends only
 * - HTTP long polling
 * - Automatic reconnection support
 * - Text-based protocol
 */
app.get('/sse', (req, res) => {
  // Required headers for SSE
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  console.log(`[SSE] New client connected. Total SSE clients: ${countActiveSSEConnections()}`);

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ 
    type: 'connection', 
    message: 'Connected to SSE stream',
    timestamp: new Date().toISOString()
  })}\n\n`);

  // Send a message every 2 seconds
  const interval = setInterval(() => {
    const message = {
      type: 'update',
      data: Math.random().toFixed(4),
      timestamp: new Date().toISOString()
    };
    res.write(`data: ${JSON.stringify(message)}\n\n`);
  }, 2000);

  // Handle client disconnect
  req.on('close', () => {
    clearInterval(interval);
    console.log(`[SSE] Client disconnected. Total SSE clients: ${countActiveSSEConnections() - 1}`);
    res.end();
  });

  req.on('error', () => {
    clearInterval(interval);
    console.log(`[SSE] Client error`);
    res.end();
  });
});

/**
 * Helper function to count active SSE connections
 * (In production, you'd track this more carefully)
 */
function countActiveSSEConnections() {
  // This is a simplified count - in production, maintain a Set like WebSockets
  return 0; // placeholder
}

// ============================================
// WEBSOCKET SERVER
// ============================================

/**
 * WebSocket Server on same HTTP server
 * 
 * Characteristics:
 * - Bi-directional: client and server both send
 * - Persistent TCP connection
 * - Lower latency than SSE (no polling)
 * - Binary and text support
 */
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  wsClients.add(ws);
  console.log(`[WebSocket] New client connected. Total clients: ${wsClients.size}`);

  // Send welcome message to new client
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Welcome to WebSocket server',
    timestamp: new Date().toISOString(),
    totalClients: wsClients.size
  }));

  // Handle messages from client
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      console.log(`[WebSocket] Received message:`, message);

      // Echo back to sender and broadcast to all clients
      broadcastToAllClients({
        type: 'clientMessage',
        message: message.message,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('[WebSocket] Error parsing message:', error);
    }
  });

  // Handle client disconnect
  ws.on('close', () => {
    wsClients.delete(ws);
    console.log(`[WebSocket] Client disconnected. Total clients: ${wsClients.size}`);

    // Notify other clients
    broadcastToAllClients({
      type: 'notification',
      message: 'A client disconnected',
      remainingClients: wsClients.size,
      timestamp: new Date().toISOString()
    });
  });

  // Handle errors
  ws.on('error', (error) => {
    console.error('[WebSocket] Error:', error);
  });
});

/**
 * Broadcast message to all connected WebSocket clients
 */
function broadcastToAllClients(message) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}

/**
 * Periodic broadcast to all WebSocket clients (every 2 seconds)
 * This simulates a server-driven update (like SSE does)
 */
setInterval(() => {
  if (wsClients.size > 0) {
    broadcastToAllClients({
      type: 'update',
      data: Math.random().toFixed(4),
      timestamp: new Date().toISOString(),
      connectedClients: wsClients.size
    });
  }
}, 2000);

// ============================================
// STATIC FILE SERVING & ROUTES
// ============================================

// Serve static files (CSS, JS, HTML)
app.use(express.static('public'));

// Serve the main HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    wsClients: wsClients.size
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`\n╔════════════════════════════════════════╗`);
  console.log(`║  SSE & WebSocket Demo Server Started   ║`);
  console.log(`╠════════════════════════════════════════╣`);
  console.log(`║  🌐 Server running on port ${PORT}       ║`);
  console.log(`║  📱 Visit: http://localhost:${PORT}     ║`);
  console.log(`║                                        ║`);
  console.log(`║  Endpoints:                            ║`);
  console.log(`║  • SSE: GET /sse                       ║`);
  console.log(`║  • WebSocket: ws://localhost:${PORT}   ║`);
  console.log(`║  • Health: GET /health                 ║`);
  console.log(`╚════════════════════════════════════════╝\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = { app, server, wss };
