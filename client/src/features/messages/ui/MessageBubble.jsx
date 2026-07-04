import { Ticks } from "../../../ui/components/Ticks.jsx";
import { formatTime } from "../../../ui/lib/format.js";
import styles from "./MessageBubble.module.css";

/** A single message bubble with image/text body, timestamp and ticks. */
export function MessageBubble({ message, isMine, isGroup }) {
  return (
    <div className={`${styles.row} ${isMine ? styles.rowOut : styles.rowIn}`}>
      <div
        className={`${styles.bubble} ${
          isMine ? styles.bubbleOut : styles.bubbleIn
        }`}
      >
        {isGroup && !isMine && (
          <div className={styles.sender}>{message.sender?.name}</div>
        )}

        {message.messageType === "image" && message.media?.url && (
          <a href={message.media.url} target="_blank" rel="noreferrer">
            <img
              className={styles.image}
              src={message.media.url}
              alt={message.media.name || "image"}
            />
          </a>
        )}

        {message.content && <div className={styles.text}>{message.content}</div>}

        <div className={styles.meta}>
          <span className={styles.time}>{formatTime(message.createdAt)}</span>
          {isMine && (
            <Ticks status={message.status} pending={message.pending} />
          )}
        </div>
      </div>
    </div>
  );
}
