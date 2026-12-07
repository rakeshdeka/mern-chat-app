const express = require("express");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const { createServer } = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const Chat = require("./models/chatModel");
const User = require("./models/userModel");
const { verifyToken } = require("./middleware/authMiddleware");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const server = createServer(app);
const io = new Server(server);
app.set("io", io);
app.use(express.json());
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/message", require("./routes/messageRoutes"));

const build = path.resolve(__dirname, "../frontend/build");
if (fs.existsSync(path.join(build, "index.html"))) {
  app.use(express.static(build));
  app.get(["/", "/chats"], (req, res) => res.sendFile(path.join(build, "index.html")));
} else {
  app.get("/", (req, res) => res.send("API is running"));
}
app.use(notFound);
app.use(errorHandler);

io.use(async (socket, next) => {
  try {
    const id = verifyToken(socket.handshake.auth.token);
    if (id && await User.exists({ _id: id })) {
      socket.data.userId = id;
      return next();
    }
  } catch {
    return next(new Error("Authentication unavailable"));
  }
  next(new Error("Please sign in again"));
});

io.on("connection", (socket) => {
  const userId = socket.data.userId;
  socket.join(`user:${userId}`);

  for (const event of ["typing", "stop typing"]) {
    socket.on(event, async (chatId) => {
      if (typeof chatId !== "string" || !/^[a-f\d]{24}$/i.test(chatId)) return;
      try {
        const chat = await Chat.findOne({ _id: chatId, users: userId }).select("users");
        if (!chat) return;
        const rooms = chat.users.filter((id) => String(id) !== userId).map((id) => `user:${id}`);
        if (rooms.length) socket.to(rooms).emit(event, { chatId, userId });
      } catch {
        console.error("Could not relay typing status");
      }
    });
  }
});

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("Set JWT_SECRET in .env before starting the server");
  await connectDB();
  await Promise.all([Chat.init(), User.init()]);
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`Server listening on port ${port}`));
}

if (require.main === module) {
  server.on("error", (error) => {
    console.error(`Server could not listen (${error.code || "unknown error"})`);
    process.exit(1);
  });
  start().catch((error) => {
    console.error(error.message.startsWith("Set JWT_SECRET") ? error.message : "Could not connect to MongoDB. Check MONGO_URI and database availability.");
    process.exit(1);
  });
}

module.exports = { app, server, io };
