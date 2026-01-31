//loads env into process
require("dotenv").config({ path: ".env.local" });

//handle backend routes
const express = require("express");
//req coz socket.io atttach to an HTTP server
const http = require("http");
//prep frontend handling
const next = require("next");
//server class
const { Server } = require("socket.io");

const { connectMongo } = require("./lib/mongo");
const TransferLog = require("./lib/TransferLog");

const dev = process.env.NODE_ENV !== "production";
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

nextApp.prepare().then(async () => {
  // Connect Mongo once when server starts
  try {
    await connectMongo();
  } catch (e) {
    console.log("Mongo connect error:", e.message);
  }

  const app = express();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: "*" }
  });

  // API route: read recent logs
  app.get("/api/logs", async (req, res) => {
    try {
      const logs = await TransferLog.find().sort({ createdAt: -1 }).limit(20);
      res.json({ logs });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  // Socket.io = signaling (helps peers connect)
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join-room", ({ roomId }) => {
      socket.join(roomId);
      socket.to(roomId).emit("peer-joined", { peerId: socket.id });
    });

    socket.on("offer", ({ roomId, offer }) => {
      socket.to(roomId).emit("offer", { offer, from: socket.id });
    });

    socket.on("answer", ({ roomId, answer }) => {
      socket.to(roomId).emit("answer", { answer, from: socket.id });
    });

    socket.on("ice-candidate", ({ roomId, candidate }) => {
      socket.to(roomId).emit("ice-candidate", { candidate, from: socket.id });
    });

    // Save transfer log to MongoDB
    socket.on("transfer-complete", async (data) => {
      try {
        await TransferLog.create({
          roomId: data.roomId,
          fileName: data.fileName,
          fileSize: data.fileSize,
          senderSocketId: data.senderId,
          receiverSocketId: data.receiverId
        });
      } catch (e) {
        console.log("Failed to save log:", e.message);
      }
    });
  });

  // Next.js pages
  app.all(/.*/, (req, res) => handle(req, res));


  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
