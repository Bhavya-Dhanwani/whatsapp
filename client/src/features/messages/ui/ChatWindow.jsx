import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiArrowLeft } from "react-icons/fi";
import { Avatar } from "../../../ui/components/Avatar.jsx";
import { Spinner } from "../../../ui/components/Spinner.jsx";
import { MessageBubble } from "./MessageBubble.jsx";
import { MessageInput } from "./MessageInput.jsx";
import { useMessages } from "../hooks/useMessages.js";
import { useChat } from "../../chats/hooks/useChats.js";
import { getSocket } from "../../../lib/socket.js";
import {
  setActiveChat,
  selectTypingInChat,
  selectPresence,
} from "../../chats/state/chatSlice.js";
import { selectCurrentUser } from "../../auth/state/authSlice.js";
import { formatDayLabel, formatLastSeen } from "../../../ui/lib/format.js";
import styles from "./ChatWindow.module.css";

/** The conversation view: header, scrollable history, and the composer. */
export function ChatWindow({ chatId }) {
  const dispatch = useDispatch();
  const me = useSelector(selectCurrentUser);
  const { data: chat } = useChat(chatId);
  const {
    messages,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(chatId);

  const typingUsers = useSelector(selectTypingInChat(chatId));
  const bottomRef = useRef(null);
  const scrollRef = useRef(null);

  // Other participant for 1-to-1 presence.
  const otherMember = chat?.isGroup
    ? null
    : chat?.members?.find((m) => m._id !== me?.id);
  const presence = useSelector(selectPresence(otherMember?._id));

  // On open / new message: mark read (blue tick) and scroll to bottom.
  useEffect(() => {
    const socket = getSocket();
    if (socket && chatId) {
      socket.emit("chat:join", { chatId });
      socket.emit("message:delivered", { chatId });
      socket.emit("message:read", { chatId });
    }
  }, [chatId, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const statusText = () => {
    if (typingUsers.length > 0)
      return <span className={styles.typing}>typing…</span>;
    if (chat?.isGroup)
      return `${chat.members?.length || 0} members`;
    if (presence?.isOnline) return "online";
    if (presence?.lastSeen) return formatLastSeen(presence.lastSeen);
    if (otherMember?.isOnline) return "online";
    return otherMember?.about || "";
  };

  let lastDay = null;

  return (
    <div className={styles.window}>
      <header className={styles.header}>
        <button
          className={styles.back}
          onClick={() => dispatch(setActiveChat(null))}
        >
          <FiArrowLeft size={22} />
        </button>
        <Avatar
          src={chat?.avatar?.url}
          name={chat?.title}
          size={40}
          group={chat?.isGroup}
        />
        <div className={styles.headerInfo}>
          <div className={styles.headerName}>{chat?.title || "…"}</div>
          <div className={styles.headerStatus}>{statusText()}</div>
        </div>
      </header>

      <div className={styles.messages} ref={scrollRef}>
        {isLoading && <Spinner center />}

        {hasNextPage && (
          <button
            className={styles.loadMore}
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading…" : "Load older messages"}
          </button>
        )}

        {messages.map((msg) => {
          const day = formatDayLabel(msg.createdAt);
          const showDay = day !== lastDay;
          lastDay = day;
          const isMine = (msg.sender?._id || msg.sender) === me?.id;

          return (
            <div key={msg._id}>
              {showDay && <div className={styles.dayDivider}>{day}</div>}
              <MessageBubble
                message={msg}
                isMine={isMine}
                isGroup={chat?.isGroup}
              />
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      <MessageInput chatId={chatId} />
    </div>
  );
}
