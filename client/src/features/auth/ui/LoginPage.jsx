import { useState } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { useAuthActions } from "../hooks/useAuth.js";
import styles from "./AuthForm.module.css";

export function LoginPage() {
  const { login } = useAuthActions();
  const [form, setForm] = useState({ identifier: "", password: "" });

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    login.mutate(form);
  };

  const errorMsg =
    login.error?.response?.data?.message || login.error?.message;

  return (
    <div className={styles.wrap}>
      <div className={styles.brand}>
        <FaWhatsapp size={28} /> Whatsapp
      </div>
      <form className={styles.card} onSubmit={onSubmit}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Log in to continue chatting</p>

        {errorMsg && <div className={styles.error}>{errorMsg}</div>}

        <div className={styles.field}>
          <label htmlFor="identifier">Email or username</label>
          <input
            id="identifier"
            name="identifier"
            value={form.identifier}
            onChange={onChange}
            autoComplete="username"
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
            autoComplete="current-password"
            required
          />
        </div>

        <button className={styles.submit} disabled={login.isPending}>
          {login.isPending ? "Logging in..." : "Log in"}
        </button>

        <p className={styles.switch}>
          Don&apos;t have an account? <Link to="/register">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
