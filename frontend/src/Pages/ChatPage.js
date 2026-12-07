import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { ChatState } from "../context/ChatProvider";
import SideDrawer from "../components/miscellaneous/SideDrawer";
import MyChats from "../components/MyChats";
import Chatbox from "../components/Chatbox";

export default function ChatPage() {
  const { user, setSelectedChat } = ChatState();
  const [socket, setSocket] = useState(null);
  const [revision, setRevision] = useState(0);
  const { token, _id: userId } = user;

  useEffect(() => {
    const connection = io({ auth: { token } });
    setSocket(connection);
    const refresh = () => setRevision((value) => value + 1);
    connection.on("connect", refresh);
    connection.on("message received", refresh);
    connection.on("group changed", ({ chatId, removedId }) => {
      if (removedId === userId) setSelectedChat((chat) => chat?._id === chatId ? null : chat);
      refresh();
    });
    return () => {
      connection.removeAllListeners();
      connection.disconnect();
    };
  }, [setSelectedChat, token, userId]);

  return (
    <div className="chat-layout">
      <SideDrawer />
      <div className="chat-grid">
        <MyChats revision={revision} />
        <Chatbox socket={socket} refreshChats={() => setRevision((value) => value + 1)} />
      </div>
    </div>
  );
}
