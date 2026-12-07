const asyncHandler = require("express-async-handler");
const Message = require("../models/messageModel");
const Chat = require("../models/chatModel");
const { isObjectIdOrHexString } = require("mongoose");

async function findChat(chatId, userId) {
  if (!isObjectIdOrHexString(chatId)) return null;
  return Chat.findOne({ _id: chatId, users: userId }).select("users");
}

const sendMessage = asyncHandler(async (req, res) => {
  const { content, chatId } = req.body;
  if (typeof content !== "string" || !content.trim() || content.trim().length > 4000) {
    return res.status(400).json({ message: "Enter a message of 1 to 4,000 characters" });
  }
  const chat = await findChat(chatId, req.user._id);
  if (!chat) return res.status(404).json({ message: "Conversation not found" });

  const message = await Message.create({ sender: req.user._id, content, chat: chat._id });
  await Chat.updateOne({
    _id: chat._id,
    $or: [{ latestMessage: null }, { latestMessage: { $lt: message._id } }],
  }, { latestMessage: message._id });

  const payload = { ...message.toObject(), sender: {
    _id: req.user._id, name: req.user.name, pic: req.user.pic,
  }, chat: { _id: chat._id } };
  req.app.get("io").to(chat.users.map((id) => `user:${id}`)).emit("message received", payload);
  res.json(payload);
});

const allMessages = asyncHandler(async (req, res) => {
  const chat = await findChat(req.params.chatId, req.user._id);
  if (!chat) return res.status(404).json({ message: "Conversation not found" });

  const messages = await Message.find({ chat: chat._id })
    .populate("sender", "name pic")
    .sort({ createdAt: 1, _id: 1 });
  res.json(messages);
});

module.exports = { sendMessage, allMessages };
