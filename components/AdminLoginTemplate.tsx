"use client";

import type { FormEvent } from "react";

type Props = {
  email: string;
  password: string;
  busy: boolean;
  error: string;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function AdminLoginTemplate({
  email,
  password,
  busy,
  error,
  setEmail,
  setPassword,
  onSubmit,
}: Props) {
  return (
    <main className="admin-shell">
      <a className="back-link" href="/">← Retour au site</a>
      <section className="admin-login content-card">
        <p className="eyebrow">ESPACE PRIVÉ</p>
        <h1>Tableau de bord</h1>
        <p>Connectez-vous avec votre compte organisateur.</p>
        <form className="login-form" onSubmit={onSubmit}>
          <label>
            Adresse e-mail
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button className="submit-button" disabled={busy}>
            {busy ? "Connexion…" : "Se connecter"}
          </button>
        </form>
        {error && <p className="error-message" role="alert">{error}</p>}
      </section>
    </main>
  );
}
