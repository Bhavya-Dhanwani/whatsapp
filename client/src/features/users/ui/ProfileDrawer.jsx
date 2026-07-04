import { useRef, useState } from "react";
import { FiArrowLeft, FiCamera, FiEdit2, FiCheck } from "react-icons/fi";
import { Avatar } from "../../../ui/components/Avatar.jsx";
import { useCurrentUser } from "../../auth/hooks/useAuth.js";
import { useUpdateProfile } from "../hooks/useUsers.js";
import { useImageKitUpload } from "../../uploads/hooks/useImageKitUpload.js";
import styles from "./ProfileDrawer.module.css";

/**
 * Profile view/editor. Avatar changes go straight to ImageKit, then the
 * returned media object is persisted via the profile update API.
 */
export function ProfileDrawer({ onClose }) {
  const me = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const { upload, isUploading, progress } = useImageKitUpload();
  const fileRef = useRef(null);

  const [editing, setEditing] = useState(null); // 'name' | 'about' | null
  const [name, setName] = useState(me?.name || "");
  const [about, setAbout] = useState(me?.about || "");

  const onPickAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    // 1) direct upload to ImageKit, 2) save media object on the user.
    const media = await upload(file, { folder: "/whatsapp/avatars" });
    updateProfile.mutate({ avatar: media });
  };

  const saveField = (field, value) => {
    updateProfile.mutate({ [field]: value });
    setEditing(null);
  };

  return (
    <div className={styles.drawer}>
      <header className={styles.header}>
        <button className={styles.back} onClick={onClose}>
          <FiArrowLeft size={22} />
        </button>
        <h2>Profile</h2>
      </header>

      <div className={styles.body}>
        <div className={styles.avatarSection}>
          <div
            className={styles.avatarWrap}
            onClick={() => fileRef.current?.click()}
          >
            <Avatar src={me?.avatar?.url} name={me?.name} size={180} />
            <div className={styles.avatarOverlay}>
              <FiCamera size={24} />
              {isUploading ? `Uploading ${progress}%` : "Change photo"}
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onPickAvatar}
          />
        </div>

        <div className={styles.section}>
          <div className={styles.label}>Your name</div>
          <div className={styles.value}>
            {editing === "name" ? (
              <>
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && saveField("name", name)
                  }
                />
                <button
                  className={styles.editBtn}
                  onClick={() => saveField("name", name)}
                >
                  <FiCheck size={20} color="var(--wa-green)" />
                </button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 16 }}>{me?.name}</span>
                <button
                  className={styles.editBtn}
                  onClick={() => {
                    setName(me?.name || "");
                    setEditing("name");
                  }}
                >
                  <FiEdit2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.label}>About</div>
          <div className={styles.value}>
            {editing === "about" ? (
              <>
                <input
                  autoFocus
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && saveField("about", about)
                  }
                />
                <button
                  className={styles.editBtn}
                  onClick={() => saveField("about", about)}
                >
                  <FiCheck size={20} color="var(--wa-green)" />
                </button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 16 }}>{me?.about}</span>
                <button
                  className={styles.editBtn}
                  onClick={() => {
                    setAbout(me?.about || "");
                    setEditing("about");
                  }}
                >
                  <FiEdit2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.label}>Username</div>
          <span style={{ fontSize: 16 }}>@{me?.username}</span>
        </div>

        <p className={styles.hint}>
          Profile photos are uploaded directly to ImageKit; only the resulting
          file metadata is stored.
        </p>
      </div>
    </div>
  );
}
