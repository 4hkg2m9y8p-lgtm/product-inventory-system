import { Head, Link } from '@inertiajs/react';
import InventoryLayout from '../../components/inventory-layout';
import ProductGrid from '../../components/product-grid';
import type { GridProduct } from '../../components/product-grid';
import { PageHeader } from '../../components/ui';

type Props = {
    category: { id: number; name: string; description: string | null };
    products: GridProduct[];
    lowStockThreshold: number;
};

export default function Show({ category, products, lowStockThreshold }: Props) {
    const count = `${products.length} ${products.length === 1 ? 'product' : 'products'} in this category.`;

    return (
        <InventoryLayout>
            <Head title={category.name} />

            <Link href="/categories" className="ui-tag">
                ← All categories
            </Link>

            <div className="mt-3">
                <PageHeader
                    title={category.name}
                    subtitle={category.description ? `${category.description} · ${count}` : count}
                />
            </div>

            <ProductGrid
                products={products}
                lowStockThreshold={lowStockThreshold}
                emptyText="No products in this category yet."
            />
        </InventoryLayout>
    );
}
