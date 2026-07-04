import { useDispatch, useSelector } from "react-redux";
import { Avatar } from "../../../ui/components/Avatar.jsx";
import { formatTime } from "../../../ui/lib/format.js";
import {
  setActiveChat,
  selectActiveChatId,
} from "../state/chatSlice.js";
import styles from "./ChatListItem.module.css";

/** A single conversation row in the sidebar. */
export function ChatListItem({ chat }) {
  const dispatch = useDispatch();
  const activeChatId = useSelector(selectActiveChatId);
  const isActive = activeChatId === chat.id;

  const last = chat.lastMessage;
  const preview = last
    ? last.messageType === "image"
      ? "📷 Photo"
      : last.content
    : "Tap to start chatting";

  return (
    <div
      className={`${styles.item} ${isActive ? styles.itemActive : ""}`}
      onClick={() => dispatch(setActiveChat(chat.id))}
    >
      <Avatar
        src={chat.avatar?.url}
        name={chat.title}
        size={48}
        group={chat.isGroup}
      />
      <div className={styles.body}>
        <div className={styles.topRow}>
          <span className={styles.name}>{chat.title}</span>
          {chat.lastMessageAt && (
            <span className={styles.time}>
              {formatTime(chat.lastMessageAt)}
            </span>
          )}
        </div>
        <div className={styles.preview}>{preview}</div>
      </div>
    </div>
  );
}
