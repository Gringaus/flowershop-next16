import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import AddToCartButton from './AddToCartButton';

type Props = {
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    imageUrl: string;
    stock: number;
    category?: { name: string };
  };
};

export default function ProductCard({ product }: Props) {
  const out = product.stock <= 0;
  return (
    <div className="card group overflow-hidden">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-sage/15">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.category && (
            <span className="absolute left-3 top-3 badge bg-paper/90 text-moss">
              {product.category.name}
            </span>
          )}
          {out && (
            <span className="absolute right-3 top-3 badge bg-ink/80 text-paper">
              Нет в наличии
            </span>
          )}
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-display text-lg font-medium text-ink transition group-hover:text-moss">
            {product.name}
          </h3>
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold text-moss">{formatPrice(product.price)}</span>
        </div>
        <div className="mt-3">
          {out ? (
            <button disabled className="btn-ghost w-full">Нет в наличии</button>
          ) : (
            <AddToCartButton product={product} />
          )}
        </div>
      </div>
    </div>
  );
}
