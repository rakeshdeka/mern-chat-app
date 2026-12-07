import { useEffect, useRef, useState } from "react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import { Avatar, Button, Heading, IconButton, Input, Spinner, Text, useToast } from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../context/ChatProvider";
import { getSenderFull } from "../config/ChatLogics";
import ProfileModal from "./miscellaneous/ProfileModal";
import UpdateGroupChatModal from "./miscellaneous/UpdateGroupChatModal";
import ScrollableChat from "./ScrollableChat";

function mergeMessages(first, second) {
  const byId = new Map([...first, ...second].map((message) => [message._id, message]));
  return [...byId.values()].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id));
}

export default function SingleChat({ socket, refreshChats }) {
  const { user, selectedChat, setSelectedChat, setChats } = ChatState();
  const chatId = selectedChat._id;
  const token = user.token;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [typists, setTypists] = useState([]);
  const typingTimer = useRef(null);
  const lastTyping = useRef(0);
  const toast = useToast();

  useEffect(() => {
    const controller = new AbortController();
    const timers = new Map();

    async function loadMessages() {
      try {
        const { data } = await axios.get(`/api/message/${chatId}`, {
          headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setMessages((current) => mergeMessages(data, current));
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("failed");
      }
    }

    function receive(message) {
      if (message.chat._id === chatId) setMessages((current) => mergeMessages(current, [message]));
    }

    function stopTyping(event) {
      if (event.chatId !== chatId) return;
      clearTimeout(timers.get(event.userId));
      timers.delete(event.userId);
      setTypists((current) => current.filter((id) => id !== event.userId));
    }

    function startTyping(event) {
      if (event.chatId !== chatId) return;
      clearTimeout(timers.get(event.userId));
      setTypists((current) => current.includes(event.userId) ? current : [...current, event.userId]);
      timers.set(event.userId, setTimeout(() => stopTyping(event), 4000));
    }

    socket?.on("connect", loadMessages);
    socket?.on("message received", receive);
    socket?.on("typing", startTyping);
    socket?.on("stop typing", stopTyping);
    loadMessages();
    return () => {
      controller.abort();
      socket?.off("connect", loadMessages);
      socket?.off("message received", receive);
      socket?.off("typing", startTyping);
      socket?.off("stop typing", stopTyping);
      timers.forEach(clearTimeout);
    };
  }, [chatId, retry, socket, token]);

  useEffect(() => () => {
    clearTimeout(typingTimer.current);
    if (typingTimer.current && socket?.connected) socket.emit("stop typing", chatId);
    typingTimer.current = null;
  }, [chatId, socket]);

  function updateDraft(event) {
    const value = event.target.value;
    setDraft(value);
    if (!socket?.connected) return;
    const now = Date.now();
    if (value.trim() && now - lastTyping.current > 1000) {
      socket.emit("typing", chatId);
      lastTyping.current = now;
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.volatile.emit("stop typing", chatId);
      typingTimer.current = null;
      lastTyping.current = 0;
    }, 2200);
  }

  async function send(event) {
    event.preventDefault();
    if (sending || !draft.trim()) return;
    setSending(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = null;
    lastTyping.current = 0;
    if (socket?.connected) socket.emit("stop typing", chatId);

    try {
      const { data } = await axios.post("/api/message", { chatId, content: draft }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDraft((current) => current === draft ? "" : current);
      setMessages((current) => mergeMessages(current, [data]));
      setChats((current) => current.map((chat) => chat._id === chatId ? { ...chat, latestMessage: data } : chat));
      if (!socket?.connected) refreshChats();
    } catch (error) {
      toast({ title: "Message could not be sent", description: error.response?.data?.message,
        status: "error", isClosable: true });
    } finally {
      setSending(false);
    }
  }

  const peer = getSenderFull(user, selectedChat.users);
  const title = selectedChat.isGroupChat ? selectedChat.chatName : peer.name;
  return (
    <>
      <header className="conversation-heading">
        <IconButton display={{ base: "inline-flex", md: "none" }} variant="ghost" aria-label="Back to conversations"
          icon={<ArrowBackIcon />} onClick={() => setSelectedChat(null)} />
        <Avatar size="sm" name={title} src={selectedChat.isGroupChat ? undefined : peer.pic} />
        <div className="conversation-title">
          <Heading as="h2" size="sm" isTruncated>{title}</Heading>
          <Text fontSize="sm" color="gray.600">{selectedChat.isGroupChat ? `${selectedChat.users.length} members` : "Direct message"}</Text>
        </div>
        {selectedChat.isGroupChat ? <UpdateGroupChatModal refreshChats={refreshChats} /> : <ProfileModal user={peer} />}
      </header>
      <div className="conversation-body">
        {status === "loading" && <Spinner label="Loading messages" m="auto" color="teal.600" />}
        {status === "failed" && <Button m="auto" onClick={() => { setStatus("loading"); setRetry((value) => value + 1); }}>Retry loading messages</Button>}
        {status === "ready" && !messages.length && <Text m="auto" color="gray.600">No messages yet. Say hello.</Text>}
        {!!messages.length && <ScrollableChat messages={messages} userId={user._id} />}
      </div>
      <div className="composer">
        {typists.length > 0 && <Text role="status" fontSize="sm" color="gray.600" mb={2}>Typing…</Text>}
        <form onSubmit={send}>
          <Input aria-label="Message" placeholder="Write a message…" maxLength={4000} value={draft} onChange={updateDraft} />
          <Button type="submit" colorScheme="teal" isLoading={sending} isDisabled={!draft.trim()}>Send</Button>
        </form>
      </div>
    </>
  );
}
