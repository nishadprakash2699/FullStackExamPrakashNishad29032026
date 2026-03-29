import type { AppProps } from 'next/app';
import '../styles/globals.css';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../src/services/api';
import { useRouter } from 'next/router';

export default function App({ Component, pageProps }: AppProps) {
  const [me, setMe] = useState<{ email: string; name: string } | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const router = useRouter();
  useEffect(() => {
    const fetchMe = () => apiGet('/api/auth/me').then((r) => setMe(r.data || null)).catch(() => setMe(null));
    const fetchCart = () =>
      apiGet('/api/cart')
        .then((r) => {
          if (r?.error?.status === 401) {
            setCartCount(0);
            return;
          }
          const items = Array.isArray(r?.data?.items) ? r.data.items : [];
          const count = items.reduce((sum: number, i: any) => sum + Number(i.quantity || 0), 0);
          setCartCount(count);
        })
        .catch(() => setCartCount(0));

    fetchMe();
    fetchCart();

    const handler = () => {
      fetchMe();
      fetchCart();
    };
    router.events.on('routeChangeComplete', handler);

    const onCartUpdated = (e: any) => {
      const cart = e?.detail;
      const items = Array.isArray(cart?.items) ? cart.items : [];
      const count = items.reduce((sum: number, i: any) => sum + Number(i.quantity || 0), 0);
      setCartCount(count);
    };
    window.addEventListener('cart:updated', onCartUpdated);
    return () => {
      router.events.off('routeChangeComplete', handler);
      window.removeEventListener('cart:updated', onCartUpdated);
    };
  }, [router.events]);
  return (
    <>
      <nav style={{ padding: 12, borderBottom: '1px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link href="/">Home</Link>
          <Link href="/cart" className="navLinkWithBadge">
            Cart{cartCount > 0 ? <span className="navBadge">{cartCount}</span> : null}
          </Link>
          <Link href="/orders">Orders</Link>
          <Link href="/reports">Reports</Link>
          {me && <Link href="/profile">Profile</Link>}
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {!me ? (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          ) : (
            <>
              <span>Hi, {me.name}</span>
              <button
                onClick={async () => {
                  await apiPost('/api/auth/logout', {});
                  setMe(null);
                  setCartCount(0);
                  location.href = '/';
                }}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
      <Component {...pageProps} />
    </>
  );
}
