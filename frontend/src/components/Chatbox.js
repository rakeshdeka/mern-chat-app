import { ChatIcon } from "@chakra-ui/icons";
import { Heading, Text } from "@chakra-ui/react";
import { ChatState } from "../context/ChatProvider";
import SingleChat from "./SingleChat";

export default function Chatbox({ socket, refreshChats }) {
  const { selectedChat } = ChatState();
  return (
    <section className={`conversation ${selectedChat ? "conversation-open" : ""}`} aria-label="Conversation">
      {selectedChat ? <SingleChat key={selectedChat._id} socket={socket} refreshChats={refreshChats} /> : (
        <div className="conversation-empty">
          <div className="empty-icon"><ChatIcon /></div>
          <Heading as="h2" size="md">Select a conversation</Heading>
          <Text color="gray.600">Open a chat or search for someone to message.</Text>
        </div>
      )}
    </section>
  );
}
