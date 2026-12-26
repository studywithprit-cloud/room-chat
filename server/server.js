require("dotenv").config({ path: __dirname + "/.env" });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const http = require("http");
const { Server } = require("socket.io");

const Message = require("./models/Message");

const app = express();

// 🔌 Connect Database
if (!process.env.JWT_SECRET) throw Error("JWT_SECRET required");
connectDB();

// 🔧 Middleware
app.use(cors({origin:"http://localhost:3000"}));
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

const { attachRooms } = require("./rooms");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const io = new Server(server, {cors:{origin:"http://localhost:3000"}});
io.use(async (socket, next) => {
  try {
    const {id,exp} = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    const user = await User.findById(id).select("name");
    if (!user || !exp) throw new Error();
    socket.data.expiry = exp * 1000;
    socket.data.name = user.name;
    next();
  } catch {
    next(new Error("Please sign in again."));
  }
});
attachRooms(io, Message);
server.listen(process.env.PORT || 5000,"127.0.0.1");
