import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InventoryLayout from '../../components/inventory-layout';
import { EmptyState, Field, Icon, PageHeader } from '../../components/ui';

type Category = {
    id: number;
    name: string;
    description: string | null;
    products_count: number;
    units_sum: number | null;
};

export default function Index({ categories }: { categories: Category[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        description: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();

        if (editingId !== null) {
            put(`/categories/${editingId}`, { onSuccess: () => cancelEdit() });
        } else {
            post('/categories', { onSuccess: () => reset() });
        }
    }

    function startEdit(c: Category) {
        setEditingId(c.id);
        setData({ name: c.name, description: c.description ?? '' });
        clearErrors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cancelEdit() {
        setEditingId(null);
        reset();
        clearErrors();
    }

    function remove(c: Category) {
        const warning =
            c.products_count > 0
                ? `Delete "${c.name}"? Its ${c.products_count} product(s) will become uncategorized.`
                : `Delete "${c.name}"?`;

        if (confirm(warning)) {
            router.delete(`/categories/${c.id}`);
        }
    }

    return (
        <InventoryLayout>
            <Head title="Categories" />

            <PageHeader eyebrow="Inventory" title="Categories" subtitle={`${categories.length} categories group your products.`} />

            <form onSubmit={submit} noValidate className="ui-card ui-card-pad mb-5">
                <div className="ui-card-title">
                    <Icon name="tag" />
                    {editingId !== null ? 'Edit category' : 'Add category'}
                </div>

                <div className="ui-form-grid">
                    <Field label="Name" error={errors.name}>
                        <input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Beverages"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Description (optional)" error={errors.description}>
                        <input
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="e.g. Soft drinks, water, juice"
                            className="w-full"
                        />
                    </Field>
                </div>

                <div className="ui-form-actions">
                    <button type="submit" disabled={processing}>
                        {editingId !== null ? 'Save' : 'Add category'}
                    </button>
                    {editingId !== null && (
                        <button type="button" onClick={cancelEdit}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            <div className="ui-table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Products</th>
                            <th>Units in stock</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    <EmptyState icon="tag" text="No categories yet." />
                                </td>
                            </tr>
                        )}

                        {categories.map((c) => (
                            <tr key={c.id}>
                                <td>
                                    <Link href={`/categories/${c.id}`} className="ui-cell-main hover:underline">
                                        {c.name}
                                    </Link>
                                </td>
                                <td className="ui-cell-sub">{c.description ?? <span className="ui-muted">-</span>}</td>
                                <td>
                                    <span className="ui-badge neutral">{c.products_count}</span>
                                </td>
                                <td>{(c.units_sum ?? 0).toLocaleString('en-US')}</td>
                                <td>
                                    <div className="ui-actions">
                                        <button type="button" onClick={() => startEdit(c)} className="ui-icon-btn" title="Edit">
                                            <Icon name="edit" size={15} />
                                        </button>
                                        <button type="button" onClick={() => remove(c)} className="ui-icon-btn danger" title="Delete">
                                            <Icon name="trash" size={15} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </InventoryLayout>
    );
}
