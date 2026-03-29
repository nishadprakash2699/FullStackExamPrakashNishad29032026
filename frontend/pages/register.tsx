import { useState } from 'react';
import { apiPost } from '../src/services/api';

export default function Register() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <main className="authPage">
      <div className="authContainer">
        <div className="authCard">
          <h1 className="authTitle">Register</h1>
          <p className="authSubTitle">Create your account</p>
          <form
            className="authForm"
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await apiPost('/api/auth/register', { email, password, name });
              setMsg(res.error ? res.error.message : 'Registered');
            }}
          >
            <input className="authInput" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="authInput" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input
              className="authInput"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="authButton" type="submit">
              Register
            </button>
          </form>
          {msg ? <p className="authMsg">{msg}</p> : null}
        </div>
      </div>
    </main>
  );
}
