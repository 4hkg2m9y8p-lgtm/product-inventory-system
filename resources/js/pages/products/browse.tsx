import { Head, Link, router } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InventoryLayout from '../../components/inventory-layout';
import ProductGrid from '../../components/product-grid';
import type { GridProduct } from '../../components/product-grid';
import { Icon, PageHeader } from '../../components/ui';

type Props = {
    products: GridProduct[];
    categories: { id: number; name: string }[];
    filters: { search: string; category: string };
    lowStockThreshold: number;
};

export default function Browse({ products, categories, filters, lowStockThreshold }: Props) {
    const [search, setSearch] = useState(filters.search);

    function query(changes: Partial<Props['filters']>) {
        const next = { ...filters, search, ...changes };

        return Object.fromEntries(Object.entries(next).filter(([, v]) => v !== ''));
    }

    function runSearch(e: FormEvent) {
        e.preventDefault();
        router.get('/products', query({}), { preserveState: true, replace: true });
    }

    function clearSearch() {
        setSearch('');
        router.get('/products', {}, { preserveState: true, replace: true });
    }

    const filtered = filters.search !== '' || filters.category !== '';

    return (
        <InventoryLayout>
            <Head title="Products" />

            <PageHeader eyebrow="Shop" title="Products" subtitle="Browse everything we have in stock." />

            <form onSubmit={runSearch} className="flex gap-2">
                <div className="ui-search w-full">
                    <Icon name="search" size={16} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, SKU or category"
                    />
                </div>
                <button type="submit">Search</button>
                {filtered && (
                    <button type="button" onClick={clearSearch}>
                        Clear
                    </button>
                )}
            </form>

            {/* Category chips: one click to filter */}
            <div className="ui-chips">
                <Link
                    href="/products"
                    data={query({ category: '' })}
                    preserveState
                    className={`ui-chip ${filters.category === '' ? 'active' : ''}`}
                >
                    All
                </Link>
                {categories.map((c) => (
                    <Link
                        key={c.id}
                        href="/products"
                        data={query({ category: String(c.id) })}
                        preserveState
                        className={`ui-chip ${filters.category === String(c.id) ? 'active' : ''}`}
                    >
                        {c.name}
                    </Link>
                ))}
            </div>

            {filtered && (
                <p className="ui-result-note mt-4">
                    {`Showing ${products.length} result(s)`}
                    {filters.search !== '' && ` for "${filters.search}"`}
                </p>
            )}

            <ProductGrid products={products} lowStockThreshold={lowStockThreshold} />
        </InventoryLayout>
    );
}
