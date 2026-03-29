import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiDelete, apiGet, apiPost, apiPut } from '../src/services/api';

export default function CartPage() {
  const [cart, setCart] = useState<{ items: any[] }>({ items: [] });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const load = async () => {
    const res = await apiGet('/api/cart');
    if (res?.error?.status === 401) {
      const next = encodeURIComponent(`${location.pathname}${location.search}`);
      location.href = `/login?next=${next}`;
      return;
    }
    setCart(res.data || { items: [] });
    setLoading(false);
  };
  useEffect(() => {
    load();
  }, []);
  const money = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return `Rs ${String(value)}`;
    return `Rs ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)}`;
  };

  const totals = useMemo(() => {
    const items = cart.items || [];
    const itemCount = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
    const total = items.reduce((sum, i) => sum + Number(i.quantity || 0) * Number(i.price || 0), 0);
    return { itemCount, total };
  }, [cart.items]);

  return (
    <main>
      <h1 className="pageTitle">Cart</h1>

      {loading ? (
        <div className="cartEmpty">Loading...</div>
      ) : cart.items.length === 0 ? (
        <div className="cartEmpty">
          <p className="cartEmptyTitle">Your cart is empty</p>
          <p className="cartEmptySub">Add some products to continue</p>
          <Link className="cartEmptyBtn" href="/">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cartGrid">
          <section className="cartList">
            {cart.items.map((i) => {
              const id = String(i.productId);
              const qty = Number(i.quantity || 0);
              const price = Number(i.price || 0);
              const subTotal = qty * price;
              const isBusy = busyId === id;
              return (
                <div key={id} className="cartItem">
                  <div className="cartItemImgWrap">
                    <img
                      className="cartItemImg"
                      src={`https://picsum.photos/seed/${encodeURIComponent(id)}/220/220`}
                      alt={String(i.name || 'Product')}
                      loading="lazy"
                    />
                  </div>
                  <div className="cartItemMain">
                    <div className="cartItemTop">
                      <div className="cartItemTitle">{i.name}</div>
                      <div className="cartItemSubTotal">{money(subTotal)}</div>
                    </div>
                    <div className="cartItemMeta">
                      <span className="cartItemPrice">{money(price)}</span>
                      <span className="cartItemDot">•</span>
                      <span className="cartItemQtyLabel">Qty</span>
                      <div className="qtyCtrl" aria-label="Quantity controls">
                        <button
                          className="qtyBtn"
                          type="button"
                          disabled={isBusy || qty <= 1}
                          onClick={async () => {
                            setBusyId(id);
                            const res = await apiPut(`/api/cart/items/${id}`, { quantity: qty - 1 });
                            setBusyId(null);
                            if (res?.error?.status === 401) {
                              const next = encodeURIComponent(`${location.pathname}${location.search}`);
                              location.href = `/login?next=${next}`;
                              return;
                            }
                            await load();
                          }}
                        >
                          −
                        </button>
                        <span className="qtyValue">{qty}</span>
                        <button
                          className="qtyBtn"
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            setBusyId(id);
                            const res = await apiPut(`/api/cart/items/${id}`, { quantity: qty + 1 });
                            setBusyId(null);
                            if (res?.error?.status === 401) {
                              const next = encodeURIComponent(`${location.pathname}${location.search}`);
                              location.href = `/login?next=${next}`;
                              return;
                            }
                            await load();
                          }}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="cartRemoveBtn"
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyId(id);
                          const res = await apiDelete(`/api/cart/items/${id}`);
                          setBusyId(null);
                          if (res?.error?.status === 401) {
                            const next = encodeURIComponent(`${location.pathname}${location.search}`);
                            location.href = `/login?next=${next}`;
                            return;
                          }
                          await load();
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          <aside className="cartSummary">
            <div className="cartSummaryCard">
              <div className="cartSummaryTitle">Summary</div>
              <div className="cartSummaryRow">
                <span>Items</span>
                <span>{totals.itemCount}</span>
              </div>
              <div className="cartSummaryRow cartSummaryTotal">
                <span>Total</span>
                <span>{money(totals.total)}</span>
              </div>
              <button
                className="cartCheckoutBtn"
                disabled={checkoutBusy}
                onClick={async () => {
                  setCheckoutBusy(true);
                  const res = await apiPost('/api/orders/checkout', { paymentMethod: 'COD' });
                  setCheckoutBusy(false);
                  if (res?.error?.status === 401) {
                    const next = encodeURIComponent(`${location.pathname}${location.search}`);
                    location.href = `/login?next=${next}`;
                    return;
                  }
                  alert(res.error ? res.error.message : `Order ${res.data?.orderId}`);
                  load();
                }}
              >
                {checkoutBusy ? 'Processing...' : 'Checkout'}
              </button>
              <p className="cartSummaryNote">Payment method: Cash on Delivery (COD)</p>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
