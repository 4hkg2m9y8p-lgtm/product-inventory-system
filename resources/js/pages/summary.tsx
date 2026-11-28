import { Head, Link } from '@inertiajs/react';
import InventoryLayout from '../components/inventory-layout';
import { EmptyState, Icon, PageHeader, Stat, daysUntil, money } from '../components/ui';

type StockItem = {
    id: number;
    name: string;
    sku: string;
    stock: number;
    expiry_date?: string | null;
};

type Props = {
    totalProducts: number;
    totalCategories: number;
    totalSuppliers: number;
    totalLocations: number;
    noSupplierCount: number;
    totalUnits: number;
    totalCustomers: number;
    uncategorizedCount: number;
    totalValue: number;
    costValue: number;
    potentialProfit: number;
    lowStockCount: number;
    outOfStockCount: number;
    expiringSoonCount: number;
    expiredCount: number;
    lowStockThreshold: number;
    expiryWarningDays: number;
    lowStock: StockItem[];
    outOfStock: StockItem[];
    expiringSoon: StockItem[];
};

const USD_TO_KHR = 4000;

function formatKHR(value: number) {
    return `៛${Math.round(value * USD_TO_KHR).toLocaleString('en-US')}`;
}

function StockList({
    title,
    items,
    tone,
    showExpiry = false,
    filterHref,
}: {
    title: string;
    items: StockItem[];
    tone: string;
    showExpiry?: boolean;
    filterHref: string;
}) {
    return (
        <div className="ui-card ui-card-pad">
            <div className="ui-card-title justify-between">
                <span className={tone}>
                    {title} <span className="ui-badge neutral ml-1">{items.length}</span>
                </span>
                {items.length > 0 && (
                    <Link href={filterHref} className="ui-tag">
                        View all →
                    </Link>
                )}
            </div>

            {items.length === 0 ? (
                <EmptyState icon="box" text="Nothing here." />
            ) : (
                <div className="ui-table-wrap" style={{ maxHeight: 320 }}>
                    <table style={{ minWidth: 0 }}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>SKU</th>
                                <th>{showExpiry ? 'Expires' : 'Stock'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.id}>
                                    <td className="ui-cell-main">{item.name}</td>
                                    <td className="ui-mono">{item.sku}</td>
                                    <td>
                                        {showExpiry && item.expiry_date
                                            ? `${item.expiry_date} (${daysUntil(item.expiry_date)}d)`
                                            : item.stock}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default function Summary(props: Props) {
    const hasAlerts = props.outOfStockCount > 0 || props.lowStockCount > 0 || props.expiredCount > 0;

    return (
        <InventoryLayout>
            <Head title="Summary" />

            <PageHeader eyebrow="Dashboard" title="Summary" subtitle="A quick look at stock, money and things that need attention.">
                <Link href="/products" className="ui-chip active">
                    Go to products →
                </Link>
            </PageHeader>

            {hasAlerts && (
                <div className="ui-alert">
                    <Icon name="alert" />
                    <span>
                        <strong>Attention:</strong> {props.outOfStockCount} out of stock, {props.lowStockCount} running low
                        {props.expiredCount > 0 && `, ${props.expiredCount} expired`}.
                    </span>
                </div>
            )}

            <h2 className="mb-3">Inventory</h2>
            <div className="ui-stats">
                <Stat
                    icon="box"
                    label="Total products"
                    value={String(props.totalProducts)}
                    note={props.uncategorizedCount > 0 ? `${props.uncategorizedCount} without a category` : 'All categorized'}
                />
                <Stat icon="layers" label="Units in stock" value={props.totalUnits.toLocaleString('en-US')} note="All products added up" tone="blue" />
                <Stat icon="tag" label="Categories" value={String(props.totalCategories)} tone="violet" />
                <Stat icon="truck" label="Suppliers" value={String(props.totalSuppliers)} tone="slate" />
                <Stat icon="pin" label="Locations" value={String(props.totalLocations)} tone="slate" />
                <Stat
                    icon="noSupplier"
                    label="No supplier"
                    value={String(props.noSupplierCount)}
                    note="Includes deleted suppliers"
                    tone={props.noSupplierCount > 0 ? 'amber' : 'green'}
                />
                <Stat icon="users" label="Customers" value={String(props.totalCustomers)} note="Registered accounts" tone="blue" />
            </div>

            <h2 className="mt-6 mb-3">Money</h2>
            <div className="ui-stats">
                <Stat icon="dollar" label="Stock value (sell price)" value={money(props.totalValue)} note="Price × stock" tone="green" />
                <Stat icon="dollar" label="Stock value KHR" value={formatKHR(props.totalValue)} note={`1 USD = ${USD_TO_KHR} KHR`} tone="green" />
                <Stat icon="dollar" label="Stock value (cost)" value={money(props.costValue)} note="Cost price × stock" tone="slate" />
                <Stat icon="trend" label="Potential profit" value={money(props.potentialProfit)} note="If all stock with a cost price sells" tone="teal" />
            </div>

            <h2 className="mt-6 mb-3">Alerts</h2>
            <div className="ui-stats">
                <Stat icon="alert" label="Low stock" value={String(props.lowStockCount)} note={`1 to ${props.lowStockThreshold} left`} tone="amber" />
                <Stat icon="x" label="Out of stock" value={String(props.outOfStockCount)} note="0 left" tone="red" />
                <Stat icon="clock" label="Expiring soon" value={String(props.expiringSoonCount)} note={`Within ${props.expiryWarningDays} days`} tone="amber" />
                <Stat icon="clock" label="Expired" value={String(props.expiredCount)} note="Remove from shelf" tone="red" />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <StockList title="Out of stock" items={props.outOfStock} tone="text-red-700" filterHref="/products?status=out" />
                <StockList title="Low stock" items={props.lowStock} tone="text-amber-700" filterHref="/products?status=low" />
                <StockList
                    title="Expiring soon"
                    items={props.expiringSoon}
                    tone="text-orange-700"
                    showExpiry
                    filterHref="/products?status=expiring"
                />
            </div>
        </InventoryLayout>
    );
}
