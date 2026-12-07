import { useEffect, useState } from "react";
import { AddIcon } from "@chakra-ui/icons";
import { Avatar, Button, Heading, Text, useToast } from "@chakra-ui/react";
import axios from "axios";
import { ChatState } from "../context/ChatProvider";
import { getSenderFull } from "../config/ChatLogics";
import ChatLoading from "./ChatLoading";
import GroupChatModal from "./miscellaneous/GroupChatModal";

export default function MyChats({ revision }) {
  const { selectedChat, setSelectedChat, user, setUser, chats, setChats } = ChatState();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const toast = useToast();
  const token = user.token;

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    axios.get("/api/chat", {
      headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setChats(data);
      setSelectedChat((chat) => data.find((item) => item._id === chat?._id) || chat);
    }).catch((error) => {
      if (controller.signal.aborted) return;
      if (error.response?.status === 401) setUser(null);
      setFailed(true);
      toast({ title: "Could not load conversations", description: error.response?.data?.message,
        status: "error", isClosable: true });
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [revision, retry, setChats, setSelectedChat, setUser, toast, token]);

  return (
    <aside className={`chat-list ${selectedChat ? "chat-list-hidden" : ""}`} aria-label="Conversations">
      <div className="list-heading">
        <Heading as="h1" size="md">Conversations</Heading>
        <GroupChatModal><Button leftIcon={<AddIcon />} size="sm" colorScheme="teal" variant="outline">New group</Button></GroupChatModal>
      </div>
      <div className="chat-list-scroll">
        {loading && !chats.length && <ChatLoading />}
        {failed && <Button onClick={() => setRetry((value) => value + 1)} size="sm" m={3}>Retry loading chats</Button>}
        {!loading && !failed && !chats.length &&
          <Text color="gray.600" p={4}>Search for someone to start your first conversation.</Text>}
        {chats.map((chat) => {
          const peer = getSenderFull(user, chat.users);
          const title = chat.isGroupChat ? chat.chatName : peer.name;
          return (
            <button key={chat._id} className="chat-list-item" aria-pressed={selectedChat?._id === chat._id}
              onClick={() => setSelectedChat(chat)}>
              <Avatar size="sm" name={title} src={chat.isGroupChat ? undefined : peer.pic} bg="teal.100" color="teal.800" />
              <span className="chat-list-label"><strong>{title}</strong><span>{chat.latestMessage?.content || "No messages yet"}</span></span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
