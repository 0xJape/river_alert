const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

// ─── Routes ─────────────────────────────────────────────────────────────────
const stationsRouter = require('./routes/stations');
const readingsRouter = require('./routes/readings');
const alertsRouter  = require('./routes/alerts');
const esp32Router   = require('./routes/esp32');

// ─── App Setup ───────────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Make io available in route handlers
app.set('io', io);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/stations', stationsRouter);
app.use('/api/readings', readingsRouter);
app.use('/api/alerts',   alertsRouter);
app.use('/api/esp32',    esp32Router);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

// ─── Serve React build in production ─────────────────────────────────────────
const clientBuild = path.join(__dirname, '..', 'client', 'dist');
if (require('fs').existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuild, 'index.html'));
  });
}

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🌊 RiverAlert Server running at http://localhost:${PORT}`);
  console.log(`📡 ESP32 should POST to: http://<YOUR_PC_IP>:${PORT}/api/esp32/data`);
  console.log(`🔌 Socket.io ready for real-time updates\n`);
});
