const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { SerialPort, ReadlineParser } = require("serialport");
const path = require("path");

// ====== Express Setup ======
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ====== Serial Port Setup (Change COM port as needed) ======
const port = new SerialPort({ path: "COM5", baudRate: 115200 });
const parser = new ReadlineParser();
port.pipe(parser);

let lastNoise = 0;

// ====== Serve Frontend ======
app.use(express.static(path.join(__dirname, "public")));

// ====== Serial Data Handling ======
parser.on("data", (data) => {
  const noise = parseInt(data.trim());
  if (!isNaN(noise)) {
    lastNoise = noise;
    console.log(`📶 Noise: ${noise} dB`);
    io.emit("noiseData", noise);
  }
});

// ====== WebSocket Connection ======
io.on("connection", (socket) => {
  console.log("🌐 Frontend connected");
  socket.emit("noiseData", lastNoise);
});

// ====== Start Server ======
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log("📡 Waiting for ESP32 data...");
});
