import { useState } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { useAuthActions } from "../hooks/useAuth.js";
import styles from "./AuthForm.module.css";

export function RegisterPage() {
  const { register } = useAuthActions();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    register.mutate(form);
  };

  const errorMsg =
    register.error?.response?.data?.message || register.error?.message;
  const fieldErrors = register.error?.response?.data?.errors || [];

  return (
    <div className={styles.wrap}>
      <div className={styles.brand}>
        <FaWhatsapp size={28} /> Whatsapp
      </div>
      <form className={styles.card} onSubmit={onSubmit}>
        <h1 className={styles.title}>Create account</h1>
        <p className={styles.subtitle}>Start chatting in seconds</p>

        {errorMsg && (
          <div className={styles.error}>
            {errorMsg}
            {fieldErrors.length > 0 && (
              <ul style={{ margin: "6px 0 0 18px" }}>
                {fieldErrors.map((e) => (
                  <li key={e.field}>{e.message}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className={styles.field}>
          <label htmlFor="name">Name</label>
          <input id="name" name="name" value={form.name} onChange={onChange} required />
        </div>

        <div className={styles.field}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            value={form.username}
            onChange={onChange}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            autoComplete="email"
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            autoComplete="new-password"
            required
          />
        </div>

        <button className={styles.submit} disabled={register.isPending}>
          {register.isPending ? "Creating..." : "Sign up"}
        </button>

        <p className={styles.switch}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
