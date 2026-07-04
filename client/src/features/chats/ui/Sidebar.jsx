import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiSearch, FiEdit, FiLogOut, FiUsers } from "react-icons/fi";
import { Avatar } from "../../../ui/components/Avatar.jsx";
import { Spinner } from "../../../ui/components/Spinner.jsx";
import { ChatListItem } from "./ChatListItem.jsx";
import { useChats } from "../hooks/useChats.js";
import { useOpenDirectChat } from "../hooks/useChats.js";
import { useUserSearch } from "../../users/hooks/useUsers.js";
import { useCurrentUser, useAuthActions } from "../../auth/hooks/useAuth.js";
import { setActiveChat } from "../state/chatSlice.js";
import styles from "./Sidebar.module.css";

/** Left pane: profile header, search (chats + users), and the chat list. */
export function Sidebar({ onNewChat, onOpenProfile }) {
  const dispatch = useDispatch();
  const me = useCurrentUser();
  const { logout } = useAuthActions();
  const { data: chats = [], isLoading } = useChats();
  const [term, setTerm] = useState("");
  const { data: users = [], isFetching: searching } = useUserSearch(term);
  const openDirect = useOpenDirectChat();

  const filteredChats = term.trim()
    ? chats.filter((c) =>
        c.title?.toLowerCase().includes(term.trim().toLowerCase())
      )
    : chats;

  const startChatWithUser = (userId) => {
    openDirect.mutate(userId, {
      onSuccess: (chat) => {
        dispatch(setActiveChat(chat.id));
        setTerm("");
      },
    });
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.me} onClick={onOpenProfile}>
          <Avatar src={me?.avatar?.url} name={me?.name} size={40} />
          <span className={styles.meName}>{me?.name}</span>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.iconBtn}
            title="New chat / group"
            onClick={onNewChat}
          >
            <FiEdit size={20} />
          </button>
          <button
            className={styles.iconBtn}
            title="Log out"
            onClick={() => logout.mutate()}
          >
            <FiLogOut size={20} />
          </button>
        </div>
      </div>

      <div className={styles.searchWrap}>
        <div className={styles.search}>
          <FiSearch size={16} color="var(--wa-text-secondary)" />
          <input
            placeholder="Search chats or users"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.list}>
        {isLoading && <Spinner center />}

        {!isLoading && (
          <>
            {filteredChats.length > 0 && (
              <>
                {term.trim() && <div className={styles.sectionLabel}>Chats</div>}
                {filteredChats.map((chat) => (
                  <ChatListItem key={chat.id} chat={chat} />
                ))}
              </>
            )}

            {term.trim() && (
              <>
                <div className={styles.sectionLabel}>
                  {searching ? "Searching users..." : "Users"}
                </div>
                {users.length === 0 && !searching && (
                  <div className={styles.empty}>No users found</div>
                )}
                {users.map((u) => (
                  <div
                    key={u.id}
                    onClick={() => startChatWithUser(u.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <UserSearchRow user={u} />
                  </div>
                ))}
              </>
            )}

            {!term.trim() && filteredChats.length === 0 && (
              <div className={styles.empty}>
                <FiUsers size={40} style={{ marginBottom: 8 }} />
                <p>No chats yet. Tap the pencil icon to start one.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function UserSearchRow({ user }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 16px",
        borderBottom: "1px solid var(--wa-border)",
      }}
    >
      <Avatar src={user.avatar?.url} name={user.name} size={44} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 500 }}>{user.name}</div>
        <div
          style={{
            fontSize: 13,
            color: "var(--wa-text-secondary)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          @{user.username} · {user.about}
        </div>
      </div>
    </div>
  );
}
