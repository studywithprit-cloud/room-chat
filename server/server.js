require("dotenv").config({ path: __dirname + "/.env" });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const http = require("http");
const { Server } = require("socket.io");

const Message = require("./models/Message");

const app = express();

// 🔌 Connect Database
connectDB();

// 🔧 Middleware
app.use(cors());
app.use(express.json());

// 🌐 Root Route
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});
app.use(
  "/api/recommendations",
  require("./routes/recommendationRoutes")
);

// 🚀 API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/test", require("./routes/testRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/user", require("./routes/userRoutes"));

// 🔥 Create HTTP Server
const server = http.createServer(app);

// 🔥 Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// 🔥 SOCKET LOGIC
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // 🚪 Join Room
  socket.on("joinRoom", async (room) => {
    socket.join(room);

    console.log(`User joined room: ${room}`);

    // 📦 Load old room messages
    const messages = await Message.find({ room }).sort({
      createdAt: 1,
    });

    socket.emit("loadMessages", messages);
  });

  // 📩 Send Room Message
  socket.on("sendRoomMessage", async (data) => {
    console.log("Room Message:", data);

    // 💾 Save message
    const savedMessage = await Message.create({
      room: data.room,
      username: data.username,
      text: data.text,
      time: data.time,
    });

    // 📡 Emit ONLY to that room
    io.to(data.room).emit("receiveRoomMessage", savedMessage);
  });

  // ❌ Disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// 🚀 Start Server
const PORT = 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});