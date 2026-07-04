import { FaWhatsapp } from "react-icons/fa";

export function EmptyState() {
  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        background: "var(--wa-panel-header)",
        color: "var(--wa-text-secondary)",
        borderBottom: "6px solid var(--wa-green)",
      }}
    >
      <FaWhatsapp size={90} color="var(--wa-green)" opacity={0.5} />
      <h2 style={{ fontWeight: 300, color: "var(--wa-text)" }}>
        Whatsapp for Web
      </h2>
      <p style={{ maxWidth: 420, textAlign: "center", lineHeight: 1.6 }}>
        Select a chat to start messaging, or search for a user to begin a new
        conversation.
      </p>
    </div>
  );
}
