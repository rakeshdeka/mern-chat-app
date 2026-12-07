const asyncHandler = require("express-async-handler");
const { isObjectIdOrHexString, Types } = require("mongoose");
const Chat = require("../models/chatModel");
const User = require("../models/userModel");

function populateChat(query) {
  return query.populate("users", "name pic email")
    .populate("groupAdmin", "name pic email")
    .populate({ path: "latestMessage", populate: { path: "sender", select: "name pic" } });
}

const accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (typeof userId !== "string" || !isObjectIdOrHexString(userId) || req.user.id === userId.toLowerCase()) {
    return res.status(400).json({ message: "Choose another user to start a conversation" });
  }
  const otherUser = await User.exists({ _id: userId });
  if (!otherUser) return res.status(404).json({ message: "User not found" });

  const users = [req.user._id, otherUser._id];
  const existing = await populateChat(Chat.findOne({ isGroupChat: false, users: { $all: users, $size: 2 } }));
  if (existing) return res.json(existing);

  const directKey = users.map(String).sort().join(":");
  const filter = { directKey };
  try {
    const chat = await populateChat(Chat.findOneAndUpdate(filter, {
      $setOnInsert: { users, chatName: "sender", isGroupChat: false },
    }, { upsert: true, new: true }));
    return res.json(chat);
  } catch (error) {
    if (error.code !== 11000) throw error;
    return res.json(await populateChat(Chat.findOne(filter)));
  }
});

const fetchChats = asyncHandler(async (req, res) => {
  res.json(await populateChat(Chat.find({ users: req.user._id }).sort({ updatedAt: -1 })));
});

function notifyGroup(req, group, removedId) {
  const rooms = group.users.map((member) => "user:" + member.id);
  if (removedId) rooms.push("user:" + removedId);
  if (rooms.length) req.app.get("io").to(rooms).emit("group changed", {
    chatId: group.id, removedId,
  });
}

const createGroupChat = asyncHandler(async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  let members = req.body.users;
  if (typeof members === "string") {
    try {
      members = JSON.parse(members);
    } catch {
      return res.status(400).json({ message: "Invalid group members" });
    }
  }
  if (!name || !Array.isArray(members) || !members.every((id) => typeof id === "string" && isObjectIdOrHexString(id))) {
    return res.status(400).json({ message: "Enter a group name and select valid members" });
  }

  const memberIds = [...new Set(members.map((id) => id.toLowerCase()))].filter((id) => id !== req.user.id);
  if (memberIds.length < 2) return res.status(400).json({ message: "Select at least two other people" });
  if (await User.countDocuments({ _id: { $in: memberIds } }) !== memberIds.length) {
    return res.status(400).json({ message: "One or more members could not be found" });
  }
  const group = await Chat.create({
    chatName: name, users: [...memberIds, req.user._id], isGroupChat: true, groupAdmin: req.user._id,
  });
  const populated = await populateChat(Chat.findById(group._id));
  notifyGroup(req, populated);
  res.status(201).json(populated);
});

function groupFilter(chatId, userId) {
  return { _id: chatId, isGroupChat: true, users: userId };
}

const renameGroup = asyncHandler(async (req, res) => {
  const { chatId, chatName } = req.body;
  if (!isObjectIdOrHexString(chatId) || typeof chatName !== "string" || !chatName.trim()) {
    return res.status(400).json({ message: "Enter a group name" });
  }
  const group = await populateChat(Chat.findOneAndUpdate(groupFilter(chatId, req.user._id),
    { chatName: chatName.trim() }, { new: true }));
  if (!group) return res.status(404).json({ message: "Group not found" });
  notifyGroup(req, group);
  res.json(group);
});

const addToGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;
  if (!isObjectIdOrHexString(chatId) || !isObjectIdOrHexString(userId)) {
    return res.status(400).json({ message: "Invalid group or user" });
  }
  if (!await User.exists({ _id: userId })) return res.status(404).json({ message: "User not found" });
  const filter = { ...groupFilter(chatId, req.user._id), groupAdmin: req.user._id };
  const group = await populateChat(Chat.findOneAndUpdate(filter, { $addToSet: { users: userId } }, { new: true }));
  if (!group) return res.status(403).json({ message: "Only the group admin can add members" });
  notifyGroup(req, group);
  res.json(group);
});

const removeFromGroup = asyncHandler(async (req, res) => {
  const { chatId, userId } = req.body;
  if (!isObjectIdOrHexString(chatId) || !isObjectIdOrHexString(userId)) {
    return res.status(400).json({ message: "Invalid group or user" });
  }
  const filter = groupFilter(chatId, req.user._id);
  if (!req.user._id.equals(userId)) filter.groupAdmin = req.user._id;
  const memberId = new Types.ObjectId(userId);
  const group = await populateChat(Chat.findOneAndUpdate(filter, [
    { $set: { users: { $filter: { input: "$users", as: "member", cond: { $ne: ["$$member", memberId] } } } } },
    { $set: { groupAdmin: { $cond: [{ $eq: ["$groupAdmin", memberId] },
      { $ifNull: [{ $arrayElemAt: ["$users", 0] }, null] }, "$groupAdmin"] } } },
  ], { new: true }));
  if (!group) return res.status(403).json({ message: "Only the group admin can remove other members" });
  notifyGroup(req, group, String(memberId));
  res.json(group);
});

module.exports = { accessChat, fetchChats, createGroupChat, renameGroup, addToGroup, removeFromGroup };
