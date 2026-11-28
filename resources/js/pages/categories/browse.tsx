import { Head, Link } from '@inertiajs/react';
import InventoryLayout from '../../components/inventory-layout';
import { EmptyState, Icon, PageHeader } from '../../components/ui';

type Category = {
    id: number;
    name: string;
    description: string | null;
    products_count: number;
};

export default function Browse({ categories }: { categories: Category[] }) {
    return (
        <InventoryLayout>
            <Head title="Categories" />

            <PageHeader eyebrow="Shop" title="Categories" subtitle="Pick a category to see its products." />

            {categories.length === 0 ? (
                <div className="ui-card">
                    <EmptyState icon="tag" text="No categories yet." />
                </div>
            ) : (
                <div className="ui-tiles">
                    {categories.map((c) => (
                        <Link key={c.id} href={`/categories/${c.id}`} className="ui-tile">
                            <span className="ui-stat-icon">
                                <Icon name="tag" size={20} />
                            </span>
                            <span className="ui-tile-title">{c.name}</span>
                            {c.description && <span className="ui-tile-text">{c.description}</span>}
                            <span className="ui-tile-go">
                                {c.products_count} {c.products_count === 1 ? 'product' : 'products'} →
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </InventoryLayout>
    );
}
