import { Link } from '@inertiajs/react';
import { EmptyState, money } from './ui';

export type GridProduct = {
    id: number;
    name: string;
    sku: string;
    description?: string | null;
    unit?: string;
    price: string | number;
    stock: number;
    category?: { id: number; name: string } | null;
};

function statusOf(stock: number, lowStockThreshold: number) {
    if (stock === 0) {
        return { label: 'Out of stock', className: 'out' };
    }
    if (stock <= lowStockThreshold) {
        return { label: `Only ${stock} left`, className: 'low' };
    }
    return { label: 'In stock', className: 'in' };
}

// Two-letter "logo" for the card top, e.g. "Jasmine Rice" -> "JR".
function initials(name: string) {
    return name
        .split(/\s+/)
        .filter((w) => /^[A-Za-z]/.test(w))
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
}

export default function ProductGrid({
    products,
    lowStockThreshold,
    emptyText = 'No products found.',
}: {
    products: GridProduct[];
    lowStockThreshold: number;
    emptyText?: string;
}) {
    if (products.length === 0) {
        return (
            <div className="ui-card mt-6">
                <EmptyState text={emptyText} />
            </div>
        );
    }

    return (
        <div className="ui-grid">
            {products.map((p) => {
                const status = statusOf(p.stock, lowStockThreshold);

                return (
                    <article key={p.id} className="ui-product">
                        <div className="ui-product-top">{initials(p.name) || '•'}</div>

                        <div className="ui-product-body">
                            {p.category && (
                                <Link href={`/categories/${p.category.id}`} className="ui-tag">
                                    {p.category.name}
                                </Link>
                            )}

                            <div className="ui-product-name">{p.name}</div>
                            {p.description && <p className="ui-product-desc">{p.description}</p>}
                            <div className="ui-cell-sub">SKU: {p.sku}</div>

                            <div className="ui-product-foot">
                                <div className="ui-price">
                                    {money(p.price)} {p.unit && <small>/ {p.unit}</small>}
                                </div>
                                <span className={`ui-badge ${status.className}`}>{status.label}</span>
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}
