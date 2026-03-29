import { useState } from 'react';
import { apiPost } from '../src/services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <main className="authPage">
      <div className="authContainer">
        <div className="authCard">
          <h1 className="authTitle">Login</h1>
          <p className="authSubTitle">Sign in to continue</p>
          <form
            className="authForm"
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await apiPost('/api/auth/login', { email, password });
              if (res.error) {
                setMsg(res.error.message || 'Request failed');
              } else {
                setMsg('');
                const params = new URLSearchParams(location.search);
                const next = params.get('next');
                location.href = next || '/';
              }
            }}
          >
            <input className="authInput" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input
              className="authInput"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="authButton" type="submit">
              Login
            </button>
          </form>
          {msg ? <p className="authMsg">{msg}</p> : null}
        </div>
      </div>
    </main>
  );
}
