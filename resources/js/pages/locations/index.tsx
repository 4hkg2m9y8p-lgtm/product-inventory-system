import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InventoryLayout from '../../components/inventory-layout';
import { EmptyState, Field, Icon, PageHeader } from '../../components/ui';

type Location = {
    id: number;
    name: string;
    code: string | null;
    description: string | null;
    products_count: number;
};

export default function Index({ locations }: { locations: Location[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        name: '',
        description: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();

        if (editingId !== null) {
            put(`/locations/${editingId}`, { onSuccess: () => cancelEdit() });
        } else {
            post('/locations', { onSuccess: () => reset() });
        }
    }

    function startEdit(l: Location) {
        setEditingId(l.id);
        setData({ code: l.code ?? '', name: l.name, description: l.description ?? '' });
        clearErrors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cancelEdit() {
        setEditingId(null);
        reset();
        clearErrors();
    }

    function remove(l: Location) {
        const warning =
            l.products_count > 0
                ? `Delete "${l.name}"? Its ${l.products_count} product(s) will stay and show "Unknown / deleted location".`
                : `Delete "${l.name}"?`;

        if (confirm(warning)) {
            router.delete(`/locations/${l.id}`);
        }
    }

    return (
        <InventoryLayout>
            <Head title="Locations" />

            <PageHeader eyebrow="Storage" title="Locations" subtitle={`${locations.length} place(s) where stock is kept.`} />

            <form onSubmit={submit} noValidate className="ui-card ui-card-pad mb-5">
                <div className="ui-card-title">
                    <Icon name="pin" />
                    {editingId !== null ? 'Edit location' : 'Add location'}
                </div>

                <div className="ui-form-grid">
                    <Field label="Code (optional)" error={errors.code} hint="Short shelf label">
                        <input
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value)}
                            placeholder="e.g. A-01"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Name" error={errors.name}>
                        <input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Cold Room"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Description (optional)" error={errors.description} wide>
                        <textarea
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="e.g. Kept at 2-6 °C. Dairy and drinks."
                            rows={2}
                        />
                    </Field>
                </div>

                <div className="ui-form-actions">
                    <button type="submit" disabled={processing}>
                        {editingId !== null ? 'Save' : 'Add location'}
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
                            <th>Code</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Products</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {locations.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    <EmptyState icon="pin" text="No locations yet." />
                                </td>
                            </tr>
                        )}

                        {locations.map((l) => (
                            <tr key={l.id}>
                                <td>{l.code ? <span className="ui-badge neutral">{l.code}</span> : <span className="ui-muted">-</span>}</td>
                                <td className="ui-cell-main">{l.name}</td>
                                <td className="ui-cell-sub">{l.description ?? <span className="ui-muted">-</span>}</td>
                                <td>
                                    <span className="ui-badge neutral">{l.products_count}</span>
                                </td>
                                <td>
                                    <div className="ui-actions">
                                        <button type="button" onClick={() => startEdit(l)} className="ui-icon-btn" title="Edit">
                                            <Icon name="edit" size={15} />
                                        </button>
                                        <button type="button" onClick={() => remove(l)} className="ui-icon-btn danger" title="Delete">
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
