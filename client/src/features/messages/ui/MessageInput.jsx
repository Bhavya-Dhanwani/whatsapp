import { useRef, useState } from "react";
import { FiPaperclip, FiSend, FiX } from "react-icons/fi";
import { useSendMessage } from "../hooks/useSendMessage.js";
import { useImageKitUpload } from "../../uploads/hooks/useImageKitUpload.js";
import { getSocket } from "../../../lib/socket.js";
import styles from "./MessageInput.module.css";

/**
 * Composer for text + image messages.
 * - Text: emits typing indicators and sends over the socket.
 * - Image: uploads to ImageKit first, then sends the media metadata.
 */
export function MessageInput({ chatId }) {
  const send = useSendMessage(chatId);
  const { upload, isUploading, progress } = useImageKitUpload();
  const [text, setText] = useState("");
  const [pendingImage, setPendingImage] = useState(null); // { file, previewUrl }
  const fileRef = useRef(null);
  const typingTimeout = useRef(null);

  const emitTyping = (isTyping) => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit(isTyping ? "typing:start" : "typing:stop", { chatId });
  };

  const onTextChange = (e) => {
    setText(e.target.value);
    emitTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => emitTyping(false), 1500);
  };

  const onPickImage = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPendingImage({ file, previewUrl: URL.createObjectURL(file) });
    }
    e.target.value = "";
  };

  const submit = async () => {
    // Image message: upload to ImageKit, then send media metadata.
    if (pendingImage) {
      try {
        const media = await upload(pendingImage.file, { folder: "/whatsapp/chat" });
        send({ messageType: "image", media, content: text.trim() });
      } catch {
        // upload hook already tracks the error state
        return;
      }
      setPendingImage(null);
      setText("");
      return;
    }

    // Text message.
    const content = text.trim();
    if (!content) return;
    send({ messageType: "text", content });
    setText("");
    emitTyping(false);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = (text.trim() || pendingImage) && !isUploading;

  return (
    <div className={styles.wrap}>
      {pendingImage && (
        <div className={styles.preview}>
          <img
            className={styles.previewImg}
            src={pendingImage.previewUrl}
            alt="preview"
          />
          <div style={{ flex: 1 }}>
            <div>{pendingImage.file.name}</div>
            {isUploading && (
              <div className={styles.progress}>Uploading… {progress}%</div>
            )}
          </div>
          <button
            className={styles.iconBtn}
            onClick={() => setPendingImage(null)}
          >
            <FiX size={20} />
          </button>
        </div>
      )}

      <div className={styles.composer}>
        <button
          className={styles.iconBtn}
          title="Attach image"
          onClick={() => fileRef.current?.click()}
        >
          <FiPaperclip size={22} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onPickImage}
        />

        <textarea
          className={styles.input}
          rows={1}
          placeholder="Type a message"
          value={text}
          onChange={onTextChange}
          onKeyDown={onKeyDown}
        />

        <button className={styles.send} onClick={submit} disabled={!canSend}>
          <FiSend size={20} />
        </button>
      </div>
    </div>
  );
}
