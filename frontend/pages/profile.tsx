import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../src/services/api';

export default function ProfilePage() {
  const [me, setMe] = useState<{ email: string; name: string } | null>(null);
  useEffect(() => {
    apiGet('/api/auth/me').then((r) => setMe(r.data || null)).catch(() => setMe(null));
  }, []);
  if (!me)
    return (
      <main>
        <h1>Profile</h1>
        <p>Not signed in</p>
      </main>
    );
  return (
    <main>
      <h1>Profile</h1>
      <p>Name: {me.name}</p>
      <p>Email: {me.email}</p>
      <button
        onClick={async () => {
          await apiPost('/api/auth/logout', {});
          location.href = '/';
        }}
      >
        Logout
      </button>
    </main>
  );
}
