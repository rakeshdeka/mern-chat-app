import { createContext, useCallback, useContext, useState } from "react";

const ChatContext = createContext();

function readSession() {
  try {
    const user = JSON.parse(localStorage.getItem("userInfo"));
    return user?._id && user?.token ? user : null;
  } catch {
    return null;
  }
}

export default function ChatProvider({ children }) {
  const [user, saveUser] = useState(readSession);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);

  const setUser = useCallback((nextUser) => {
    if (nextUser) localStorage.setItem("userInfo", JSON.stringify(nextUser));
    else localStorage.removeItem("userInfo");
    saveUser(nextUser);
    setSelectedChat(null);
    setChats([]);
  }, []);

  return (
    <ChatContext.Provider value={{ user, setUser, selectedChat, setSelectedChat, chats, setChats }}>
      {children}
    </ChatContext.Provider>
  );
}

export const ChatState = () => useContext(ChatContext);
