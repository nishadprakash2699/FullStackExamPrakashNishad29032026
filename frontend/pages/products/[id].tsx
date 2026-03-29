import type { GetServerSideProps } from 'next';
import { apiPost } from '../../src/services/api';

type Product = {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category?: string;
};

type Props = {
  product: Product | null;
};

export default function ProductPage({ product }: Props) {
  if (!product) return <main><h1>Not Found</h1></main>;
  const price = `Rs ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(product.price)}`;
  return (
    <main>
      <img
        src={`https://picsum.photos/seed/${encodeURIComponent(product._id)}/900/900`}
        alt={product.name}
        style={{ width: '100%', maxWidth: 520, borderRadius: 12, border: '1px solid #e5e7eb', display: 'block', marginBottom: 16 }}
      />
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>{price}</p>
      <p>{product.category}</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await apiPost('/api/cart/items', { productId: product._id, quantity: 1 });
          if (res?.error?.status === 401) {
            const next = encodeURIComponent(`${location.pathname}${location.search}`);
            location.href = `/login?next=${next}`;
            return;
          }
          if (res?.error) return;
          location.href = '/cart';
        }}
      >
        <button type="submit">Add to Cart</button>
      </form>
    </main>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const id = ctx.params?.id as string;
  const reqBase = ctx.req?.headers?.host ? `http://${ctx.req.headers.host}` : '';
  const base = process.env.NEXT_PUBLIC_API_BASE || reqBase || 'http://localhost:3000';
  const res = await fetch(`${base}/api/products/${id}`).catch(() => null);
  const data = (await res?.json()) ?? { data: null };
  return { props: { product: data.data } };
};
