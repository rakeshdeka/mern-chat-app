const mongoose = require("mongoose");

mongoose.set("strictQuery", true);

module.exports = async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern-chat-app", {
    serverSelectionTimeoutMS: 5000,
  });
  console.log("MongoDB connected");
};
