import { useLayoutEffect, useRef } from "react";
import { Avatar } from "@chakra-ui/react";

export default function ScrollableChat({ messages, userId }) {
  const log = useRef(null);

  useLayoutEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  return (
    <div className="message-log" ref={log} role="log" aria-label="Messages">
      {messages.map((message, index) => {
        const mine = message.sender?._id === userId;
        const showSender = !mine && (index === 0 || messages[index - 1].sender?._id !== message.sender?._id);
        return (
          <div className={`message-row ${mine ? "message-mine" : ""}`} key={message._id}>
            {!mine && <div className="message-avatar">
              {showSender && <Avatar size="xs" name={message.sender?.name} src={message.sender?.pic} />}
            </div>}
            <div className="message-bubble">
              {showSender && <strong>{message.sender?.name || "Unavailable user"}</strong>}
              {message.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
