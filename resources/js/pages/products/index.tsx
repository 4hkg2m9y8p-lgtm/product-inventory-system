import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InventoryLayout from '../../components/inventory-layout';
import type { Paginated } from '../../components/ui';
import { EmptyState, ExpiryBadge, Field, Icon, PageHeader, Pagination, StockBadge, money } from '../../components/ui';

type Option = { id: number; name: string };
type LocationOption = Option & { code: string | null };

type Product = {
    id: number;
    name: string;
    sku: string;
    barcode: string | null;
    description: string | null;
    unit: string;
    cost_price: string | null;
    price: string | number;
    stock: number;
    expiry_date: string | null;
    category_id: number | null;
    category: Option | null;
    supplier_id: number | null;
    supplier: Option | null; // null while supplier_id is set = supplier was deleted
    location_id: number | null;
    location: LocationOption | null;
};

type Filters = {
    search: string;
    category: string;
    supplier: string;
    location: string;
    status: string;
    sort: string;
    dir: 'asc' | 'desc';
};

type Props = {
    products: Paginated<Product>;
    categories: Option[];
    suppliers: Option[];
    locations: LocationOption[];
    units: string[];
    filters: Filters;
    lowStockThreshold: number;
    expiryWarningDays: number;
};

const emptyForm = {
    name: '',
    sku: '',
    barcode: '',
    description: '',
    category_id: '',
    supplier_id: '',
    location_id: '',
    unit: 'pcs',
    cost_price: '',
    price: '',
    stock: '',
    expiry_date: '',
};

// "-" = never set. "Unknown / deleted ..." = was set, but that record is deleted.
function linkedName(id: number | null, item: Option | null, kind: 'supplier' | 'location') {
    if (id === null) {
        return <span className="ui-muted">-</span>;
    }
    if (item === null) {
        return <span className="ui-deleted">Unknown / deleted {kind}</span>;
    }
    return item.name;
}

export default function Index({
    products,
    categories,
    suppliers,
    locations,
    units,
    filters,
    lowStockThreshold,
    expiryWarningDays,
}: Props) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [search, setSearch] = useState(filters.search);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm(emptyForm);

    /* ---------- form ---------- */

    function submit(e: FormEvent) {
        e.preventDefault();

        if (editingId !== null) {
            put(`/products/${editingId}`, { preserveScroll: true, onSuccess: () => cancelEdit() });
        } else {
            post('/products', { preserveScroll: true, onSuccess: () => reset() });
        }
    }

    function startEdit(p: Product) {
        setEditingId(p.id);
        setFormOpen(true);
        setData({
            name: p.name,
            sku: p.sku,
            barcode: p.barcode ?? '',
            description: p.description ?? '',
            category_id: p.category_id ? String(p.category_id) : '',
            // A deleted supplier/location is not in the dropdown, so it starts as "None".
            supplier_id: p.supplier ? String(p.supplier.id) : '',
            location_id: p.location ? String(p.location.id) : '',
            unit: p.unit || 'pcs',
            cost_price: p.cost_price ?? '',
            price: String(p.price),
            stock: String(p.stock),
            expiry_date: p.expiry_date ?? '',
        });
        clearErrors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cancelEdit() {
        setEditingId(null);
        reset();
        clearErrors();
    }

    function remove(p: Product) {
        if (confirm(`Delete "${p.name}"?`)) {
            router.delete(`/products/${p.id}`, { preserveScroll: true });
        }
    }

    /* ---------- search, filters, sorting ---------- */

    function go(changes: Partial<Filters>) {
        const next = { ...filters, search, ...changes };
        // Leave empty values out of the URL so it stays short and clean.
        const query = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== ''));
        router.get('/products', query, { preserveState: true, preserveScroll: true, replace: true });
    }

    function runSearch(e: FormEvent) {
        e.preventDefault();
        go({});
    }

    function clearAll() {
        setSearch('');
        router.get('/products', {}, { preserveState: true, replace: true });
    }

    function sortBy(column: string) {
        const dir = filters.sort === column && filters.dir === 'asc' ? 'desc' : 'asc';
        go({ sort: column, dir });
    }

    function SortHeader({ column, label }: { column: string; label: string }) {
        const active = filters.sort === column;

        return (
            <th>
                <button type="button" onClick={() => sortBy(column)} className={`ui-sort ${active ? 'active' : ''}`}>
                    {label}
                    <Icon name={active ? (filters.dir === 'asc' ? 'up' : 'down') : 'sort'} size={13} />
                </button>
            </th>
        );
    }

    const hasFilters =
        filters.search !== '' ||
        filters.category !== '' ||
        filters.supplier !== '' ||
        filters.location !== '' ||
        filters.status !== '';

    return (
        <InventoryLayout>
            <Head title="Products" />

            <PageHeader eyebrow="Inventory" title="Products" subtitle={`${products.total} product(s) match your view.`} />

            {categories.length === 0 && (
                <div className="ui-alert warn">
                    <Icon name="alert" />
                    <span>
                        You have no categories yet.{' '}
                        <Link href="/categories" className="font-semibold underline">
                            Add a category first
                        </Link>
                        , then come back to add products.
                    </span>
                </div>
            )}

            {/* ---------- Add / edit form (folds away when not needed) ---------- */}
            <details
                className="ui-card ui-panel mb-5"
                open={formOpen || editingId !== null}
                onToggle={(e) => setFormOpen((e.target as HTMLDetailsElement).open)}
            >
                <summary>{editingId !== null ? 'Edit product' : 'Add a new product'}</summary>

                <form onSubmit={submit} noValidate className="ui-panel-body">
                    <div className="ui-form-grid">
                        <Field label="Name" error={errors.name}>
                            <input
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="e.g. Jasmine Rice 5kg"
                                className="w-full"
                            />
                        </Field>

                        <Field label="SKU" error={errors.sku}>
                            <input
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                placeholder="Unique code, e.g. RIC-001"
                                className="w-full"
                            />
                        </Field>

                        <Field label="Barcode (optional)" error={errors.barcode}>
                            <input
                                value={data.barcode}
                                onChange={(e) => setData('barcode', e.target.value)}
                                placeholder="e.g. 8850000001000"
                                className="w-full"
                            />
                        </Field>

                        <Field label="Category" error={errors.category_id}>
                            <select
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className="w-full"
                            >
                                <option value="">Select a category</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Supplier (optional)" error={errors.supplier_id}>
                            <select
                                value={data.supplier_id}
                                onChange={(e) => setData('supplier_id', e.target.value)}
                                className="w-full"
                            >
                                <option value="">None</option>
                                {suppliers.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.name}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Location (optional)" error={errors.location_id}>
                            <select
                                value={data.location_id}
                                onChange={(e) => setData('location_id', e.target.value)}
                                className="w-full"
                            >
                                <option value="">None</option>
                                {locations.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.code ? `${l.code} · ${l.name}` : l.name}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Unit" error={errors.unit}>
                            <select value={data.unit} onChange={(e) => setData('unit', e.target.value)} className="w-full">
                                {units.map((u) => (
                                    <option key={u} value={u}>
                                        {u}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Cost price (optional)" error={errors.cost_price} hint="What you pay the supplier">
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={data.cost_price}
                                onChange={(e) => setData('cost_price', e.target.value)}
                                placeholder="e.g. 4.20"
                                className="w-full"
                            />
                        </Field>

                        <Field label="Selling price" error={errors.price}>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={data.price}
                                onChange={(e) => setData('price', e.target.value)}
                                placeholder="More than 0, e.g. 6.50"
                                className="w-full"
                            />
                        </Field>

                        <Field label="Stock" error={errors.stock}>
                            <input
                                type="number"
                                step="1"
                                min="0"
                                value={data.stock}
                                onChange={(e) => setData('stock', e.target.value)}
                                placeholder="0 or more, e.g. 24"
                                className="w-full"
                            />
                        </Field>

                        <Field label="Expiry date (optional)" error={errors.expiry_date}>
                            <input
                                type="date"
                                value={data.expiry_date}
                                onChange={(e) => setData('expiry_date', e.target.value)}
                                className="w-full"
                            />
                        </Field>

                        <Field label="Description (optional)" error={errors.description} wide>
                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="e.g. Premium Cambodian fragrant rice, 5 kg bag."
                                rows={2}
                            />
                        </Field>
                    </div>

                    <div className="ui-form-actions">
                        <button type="submit" disabled={processing}>
                            {editingId !== null ? 'Save changes' : 'Add product'}
                        </button>
                        {editingId !== null && (
                            <button type="button" onClick={cancelEdit}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </details>

            {/* ---------- Search + filters ---------- */}
            <form onSubmit={runSearch} className="ui-card ui-toolbar">
                <div>
                    <label>Search</label>
                    <div className="ui-search">
                        <Icon name="search" size={16} />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="SKU, name, category or barcode"
                        />
                    </div>
                </div>

                <div>
                    <label>Category</label>
                    <select value={filters.category} onChange={(e) => go({ category: e.target.value })} className="w-full">
                        <option value="">All</option>
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Supplier</label>
                    <select value={filters.supplier} onChange={(e) => go({ supplier: e.target.value })} className="w-full">
                        <option value="">All</option>
                        <option value="none">No / deleted supplier</option>
                        {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Location</label>
                    <select value={filters.location} onChange={(e) => go({ location: e.target.value })} className="w-full">
                        <option value="">All</option>
                        <option value="none">No / deleted location</option>
                        {locations.map((l) => (
                            <option key={l.id} value={l.id}>
                                {l.code ? `${l.code} · ${l.name}` : l.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Status</label>
                    <select value={filters.status} onChange={(e) => go({ status: e.target.value })} className="w-full">
                        <option value="">All</option>
                        <option value="in">In stock</option>
                        <option value="low">Low stock</option>
                        <option value="out">Out of stock</option>
                        <option value="expiring">Expiring soon</option>
                        <option value="expired">Expired</option>
                    </select>
                </div>

                <div className="flex gap-2">
                    <button type="submit">Search</button>
                    {hasFilters && (
                        <button type="button" onClick={clearAll}>
                            Clear
                        </button>
                    )}
                </div>
            </form>

            {/* ---------- Table ---------- */}
            <div className="ui-table-wrap">
                <table>
                    <thead>
                        <tr>
                            <SortHeader column="name" label="Product" />
                            <SortHeader column="sku" label="SKU" />
                            <th>Category</th>
                            <th>Supplier</th>
                            <th>Location</th>
                            <SortHeader column="price" label="Price" />
                            <SortHeader column="stock" label="Stock" />
                            <SortHeader column="expiry_date" label="Status" />
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.data.length === 0 && (
                            <tr>
                                <td colSpan={9}>
                                    <EmptyState text={hasFilters ? 'No products match these filters.' : 'No products yet.'} />
                                </td>
                            </tr>
                        )}

                        {products.data.map((p) => (
                            <tr key={p.id}>
                                <td>
                                    <div className="ui-cell-main">{p.name}</div>
                                    {p.barcode && <div className="ui-cell-sub">#{p.barcode}</div>}
                                </td>
                                <td className="ui-mono">{p.sku}</td>
                                <td>{p.category?.name ?? <span className="ui-muted">-</span>}</td>
                                <td>{linkedName(p.supplier_id, p.supplier, 'supplier')}</td>
                                <td>
                                    {p.location?.code ? (
                                        <span title={p.location.name}>
                                            <span className="ui-badge neutral">{p.location.code}</span>
                                        </span>
                                    ) : (
                                        linkedName(p.location_id, p.location, 'location')
                                    )}
                                </td>
                                <td>
                                    <div className="ui-cell-main">{money(p.price)}</div>
                                    {p.cost_price !== null && <div className="ui-cell-sub">cost {money(p.cost_price)}</div>}
                                </td>
                                <td>
                                    <span className="ui-cell-main">{p.stock}</span>{' '}
                                    <span className="ui-cell-sub">{p.unit}</span>
                                </td>
                                <td>
                                    <div className="flex flex-col items-start gap-1">
                                        <StockBadge stock={p.stock} lowStockThreshold={lowStockThreshold} />
                                        <ExpiryBadge date={p.expiry_date} warningDays={expiryWarningDays} />
                                    </div>
                                </td>
                                <td>
                                    <div className="ui-actions">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(p)}
                                            className="ui-icon-btn"
                                            title="Edit"
                                            aria-label={`Edit ${p.name}`}
                                        >
                                            <Icon name="edit" size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(p)}
                                            className="ui-icon-btn danger"
                                            title="Delete"
                                            aria-label={`Delete ${p.name}`}
                                        >
                                            <Icon name="trash" size={15} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Pagination page={products} />
        </InventoryLayout>
    );
}
