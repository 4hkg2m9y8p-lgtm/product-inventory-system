import { Head, Link, usePage } from '@inertiajs/react';
import InventoryLayout from '../components/inventory-layout';
import type { IconName } from '../components/ui';
import { Icon } from '../components/ui';

type Tile = { href: string; title: string; text: string; icon: IconName; adminOnly?: boolean };

const tiles: Tile[] = [
    { href: '/summary', title: 'Summary', text: 'Totals, stock value, profit and alerts.', icon: 'chart', adminOnly: true },
    { href: '/products', title: 'Products', text: 'Search, filter and manage every product.', icon: 'box' },
    { href: '/categories', title: 'Categories', text: 'Products grouped by type.', icon: 'tag' },
    { href: '/suppliers', title: 'Suppliers', text: 'Who we buy from, with contact details.', icon: 'truck', adminOnly: true },
    { href: '/locations', title: 'Locations', text: 'Shelves, cold rooms and the warehouse.', icon: 'pin', adminOnly: true },
];

export default function Home() {
    const page = usePage();
    const role = (page.props as unknown as { auth?: { user: { role: string } | null } }).auth?.user?.role;
    const isAdmin = role === 'admin';

    // Customers and guests only see the tiles they are allowed to open.
    const visible = tiles.filter((t) => !t.adminOnly || isAdmin);

    return (
        <InventoryLayout>
            <Head title="Home" />

            <section className="ui-hero">
                <h1 className="text-3xl font-bold">Product Inventory Management</h1>
                <p>
                    {isAdmin
                        ? 'Keep stock, suppliers and shelf locations organised, and spot low stock and expiring products early.'
                        : 'Browse our products by name or category and check what is in stock.'}
                </p>
            </section>

            <div className="ui-tiles">
                {visible.map((t) => (
                    <Link key={t.href} href={t.href} className="ui-tile">
                        <span className="ui-stat-icon">
                            <Icon name={t.icon} size={20} />
                        </span>
                        <span className="ui-tile-title">{t.title}</span>
                        <span className="ui-tile-text">{t.text}</span>
                        <span className="ui-tile-go">Open →</span>
                    </Link>
                ))}
            </div>
        </InventoryLayout>
    );
}
