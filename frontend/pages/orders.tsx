import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '../src/services/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const load = async () => {
      const r = await apiGet('/api/orders');
      if (r?.error?.status === 401) {
        const next = encodeURIComponent(`${location.pathname}${location.search}`);
        location.href = `/login?next=${next}`;
        return;
      }
      setOrders(r.data || []);
      setLoading(false);
    };
    load();
  }, []);
  const money = (value: any) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return `Rs ${String(value)}`;
    return `Rs ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)}`;
  };

  const totals = useMemo(() => {
    const count = orders.length;
    const total = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    return { count, total };
  }, [orders]);

  const statusClass = (status: any) => {
    const s = String(status || '').toLowerCase();
    if (s === 'paid') return 'statusPill statusPaid';
    if (s === 'pending') return 'statusPill statusPending';
    if (s === 'cancelled' || s === 'canceled') return 'statusPill statusCancelled';
    return 'statusPill';
  };

  return (
    <main>
      <h1 className="pageTitle">Orders</h1>

      {loading ? (
        <div className="ordersEmpty">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="ordersEmpty">
          <p className="ordersEmptyTitle">No orders yet</p>
          <p className="ordersEmptySub">Your completed orders will appear here</p>
          <Link className="ordersEmptyBtn" href="/">
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="ordersSummary">
            <div className="ordersSummaryItem">
              <span className="ordersSummaryLabel">Orders</span>
              <span className="ordersSummaryValue">{totals.count}</span>
            </div>
            <div className="ordersSummaryItem">
              <span className="ordersSummaryLabel">Total spent</span>
              <span className="ordersSummaryValue">{money(totals.total)}</span>
            </div>
          </div>

          <section className="ordersList">
            {orders.map((o) => {
              const orderId = String(o.id);
              const createdAt = o.created_at ? new Date(o.created_at).toLocaleString() : '';
              return (
                <article key={orderId} className="orderCard">
                  <header className="orderHeader">
                    <div className="orderHeaderLeft">
                      <div className="orderId">Order #{orderId.slice(0, 8)}</div>
                      <div className="orderMeta">{createdAt}</div>
                    </div>
                    <div className="orderHeaderRight">
                      <div className={statusClass(o.status)}>{String(o.status || 'UNKNOWN')}</div>
                      <div className="orderTotal">{money(o.total_amount)}</div>
                    </div>
                  </header>

                  <div className="orderItems">
                    {(o.items || []).map((i: any) => {
                      const itemId = String(i.id);
                      const pid = String(i.product_id || '');
                      const qty = Number(i.quantity || 0);
                      const unit = Number(i.unit_price || 0);
                      const sub = qty * unit;
                      return (
                        <div key={itemId} className="orderItem">
                          <div className="orderItemImgWrap">
                            <img
                              className="orderItemImg"
                              src={`https://picsum.photos/seed/${encodeURIComponent(pid || itemId)}/180/180`}
                              alt={String(i.product_name || 'Product')}
                              loading="lazy"
                            />
                          </div>
                          <div className="orderItemMain">
                            {pid ? (
                              <Link className="orderItemName" href={`/products/${pid}`}>
                                {String(i.product_name)}
                              </Link>
                            ) : (
                              <div className="orderItemName">{String(i.product_name)}</div>
                            )}
                            <div className="orderItemMeta">
                              <span>{money(unit)}</span>
                              <span className="orderItemDot">•</span>
                              <span>Qty {qty}</span>
                              <span className="orderItemDot">•</span>
                              <span className="orderItemSubTotal">{money(sub)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}
