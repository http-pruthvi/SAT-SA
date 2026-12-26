import React, { useState } from 'react';
import { API_BASE, getToken, setToken } from '../api';

export const LoginGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [signedIn, setSignedIn] = useState(Boolean(getToken()));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (signedIn) return <>{children}</>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) return setError('Wrong username or password');
      setToken((await res.json()).token);
      setSignedIn(true);
    } catch {
      setError('Cannot reach the backend');
    }
  };

  return (
    <form onSubmit={submit} style={{ maxWidth: 320, margin: '20vh auto', display: 'grid', gap: 12 }}>
      <h2>SAT-SA sign in</h2>
      <input placeholder="Username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input placeholder="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Sign in</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
};
