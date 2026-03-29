import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiDelete, apiGet, apiPost, apiPut } from '../src/services/api';

type Product = {
  _id: string;
  name: string;
  price: number;
  category?: string;
};

type Props = {
  products: Product[];
  categories: string[];
  page: number;
  totalPages: number;
  search: string;
  category: string;
  limit: number;
};

export default function Home({ products, categories, page, totalPages, search, category, limit }: Props) {
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [cartQty, setCartQty] = useState<Record<string, number>>({});
  const [qtyBusyId, setQtyBusyId] = useState<string | null>(null);

  const formatPrice = (value: number) => `Rs ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value)}`;

  const applyCartToQty = (cart: any) => {
    const items = Array.isArray(cart?.items) ? cart.items : [];
    const next: Record<string, number> = {};
    for (const i of items) {
      const id = String(i.productId || '');
      const q = Number(i.quantity || 0);
      if (id && q > 0) next[id] = q;
    }
    setCartQty(next);
  };

  useEffect(() => {
    apiGet('/api/cart').then((r) => {
      if (r?.error?.status === 401) return;
      if (r?.data) applyCartToQty(r.data);
    });
  }, []);

  return (
    <>
      <Head>
        <title>Store</title>
      </Head>
      <main>
        <h1 className="pageTitle">Products</h1>
        <form method="get" className="filters">
          <input name="search" placeholder="Search" defaultValue={search} />
          <select name="category" defaultValue={category || ''}>
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select name="limit" defaultValue={String(limit)}>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
          <button type="submit">Apply</button>
        </form>

        <section className="productGrid">
          {products.map((p) => {
            const qty = cartQty[p._id] || 0;
            const isBusy = addingId === p._id || qtyBusyId === p._id;
            return (
              <article key={p._id} className="productCard">
                <Link href={`/products/${p._id}`} className="productCardLink">
                  <div className="productImage">
                    <img
                      className="productImageImg"
                      src={`https://picsum.photos/seed/${encodeURIComponent(p._id)}/600/600`}
                      alt={p.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="productBody">
                    <p className="brandLine">{p.category || 'Brand'}</p>
                    <p className="productName">{p.name}</p>
                    <p className="priceNow">{formatPrice(p.price)}</p>
                  </div>
                </Link>
                <div className="productActions">
                  {qty > 0 ? (
                    <div className="qtyInline" aria-label="Quantity">
                      <button
                        type="button"
                        className="qtyInlineBtn"
                        disabled={isBusy}
                        onClick={async () => {
                          setQtyBusyId(p._id);
                          const res =
                            qty - 1 <= 0
                              ? await apiDelete(`/api/cart/items/${p._id}`)
                              : await apiPut(`/api/cart/items/${p._id}`, { quantity: qty - 1 });
                          setQtyBusyId(null);
                          if (res?.error?.status === 401) {
                            const next = encodeURIComponent(`${location.pathname}${location.search}`);
                            location.href = `/login?next=${next}`;
                            return;
                          }
                          if (res?.data) applyCartToQty(res.data);
                        }}
                      >
                        −
                      </button>
                      <span className="qtyInlineValue">{qty}</span>
                      <button
                        type="button"
                        className="qtyInlineBtn"
                        disabled={isBusy}
                        onClick={async () => {
                          setQtyBusyId(p._id);
                          const res = await apiPut(`/api/cart/items/${p._id}`, { quantity: qty + 1 });
                          setQtyBusyId(null);
                          if (res?.error?.status === 401) {
                            const next = encodeURIComponent(`${location.pathname}${location.search}`);
                            location.href = `/login?next=${next}`;
                            return;
                          }
                          if (res?.data) applyCartToQty(res.data);
                        }}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="addToCartBtn"
                      disabled={isBusy}
                      onClick={async () => {
                        setAddingId(p._id);
                        const res = await apiPost('/api/cart/items', { productId: p._id, quantity: 1 });
                        setAddingId(null);
                        if (res?.error) {
                          if (res.error.status === 401) {
                            const next = encodeURIComponent(`${location.pathname}${location.search}`);
                            location.href = `/login?next=${next}`;
                            return;
                          }
                          alert(res.error.message || 'Request failed');
                          return;
                        }
                        if (res?.data) applyCartToQty(res.data);
                        setAddedId(p._id);
                        setTimeout(() => setAddedId((curr) => (curr === p._id ? null : curr)), 1200);
                      }}
                    >
                      {addedId === p._id ? 'Added' : addingId === p._id ? 'Adding...' : 'Add to Cart'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        <div className="pager">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="pagerLinks">
            {page > 1 && (
              <Link
                href={{
                  pathname: '/',
                  query: { search, category, limit, page: page - 1 }
                }}
              >
                Prev
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={{
                  pathname: '/',
                  query: { search, category, limit, page: page + 1 }
                }}
              >
                Next
              </Link>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const reqBase = ctx.req?.headers?.host ? `http://${ctx.req.headers.host}` : '';
  const base = process.env.NEXT_PUBLIC_API_BASE || reqBase || 'http://localhost:3000';
  const search = String(ctx.query.search || '');
  const category = String(ctx.query.category || '');
  const page = parseInt(String(ctx.query.page || '1'), 10);
  const limitRaw = Object.prototype.hasOwnProperty.call(ctx.query, 'limit') ? String(ctx.query.limit || '') : '20';
  const limit = parseInt(limitRaw || '20', 10);

  const categoriesUrl = new URL('/api/reports/mongo/category-sales', base);
  const categoriesRes = await fetch(categoriesUrl.toString()).catch(() => null);
  const categoriesJson = (await categoriesRes?.json().catch(() => null)) as any;
  const categories = Array.isArray(categoriesJson?.data)
    ? categoriesJson.data.map((r: any) => String(r.category)).filter(Boolean)
    : [];
  const url = new URL('/api/products', base);
  if (search) url.searchParams.set('search', search);
  if (category) url.searchParams.set('category', category);
  url.searchParams.set('page', String(page));
  url.searchParams.set('limit', String(limit));
  const res = await fetch(url.toString()).catch(() => null);
  const data = (await res?.json()) ?? { data: [], page, totalPages: 1 };
  return {
    props: {
      products: data.data,
      page: data.page || page,
      categories,
      totalPages: data.totalPages || 1,
      search,
      category,
      limit
    }
  };
};
