import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InventoryLayout from '../../components/inventory-layout';
import { EmptyState, Field, Icon, PageHeader } from '../../components/ui';

type Supplier = {
    id: number;
    name: string;
    contact_person: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    products_count: number;
};

const emptyForm = { name: '', contact_person: '', email: '', phone: '', address: '', notes: '' };

export default function Index({ suppliers }: { suppliers: Supplier[] }) {
    const [editingId, setEditingId] = useState<number | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm(emptyForm);

    function submit(e: FormEvent) {
        e.preventDefault();

        if (editingId !== null) {
            put(`/suppliers/${editingId}`, { onSuccess: () => cancelEdit() });
        } else {
            post('/suppliers', { onSuccess: () => reset() });
        }
    }

    function startEdit(s: Supplier) {
        setEditingId(s.id);
        setData({
            name: s.name,
            contact_person: s.contact_person ?? '',
            email: s.email ?? '',
            phone: s.phone ?? '',
            address: s.address ?? '',
            notes: s.notes ?? '',
        });
        clearErrors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cancelEdit() {
        setEditingId(null);
        reset();
        clearErrors();
    }

    function remove(s: Supplier) {
        const warning =
            s.products_count > 0
                ? `Delete "${s.name}"? Its ${s.products_count} product(s) will stay and show "Unknown / deleted supplier".`
                : `Delete "${s.name}"?`;

        if (confirm(warning)) {
            router.delete(`/suppliers/${s.id}`);
        }
    }

    return (
        <InventoryLayout>
            <Head title="Suppliers" />

            <PageHeader eyebrow="Purchasing" title="Suppliers" subtitle={`${suppliers.length} active supplier(s).`} />

            <form onSubmit={submit} noValidate className="ui-card ui-card-pad mb-5">
                <div className="ui-card-title">
                    <Icon name="truck" />
                    {editingId !== null ? 'Edit supplier' : 'Add supplier'}
                </div>

                <div className="ui-form-grid">
                    <Field label="Name" error={errors.name}>
                        <input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Mekong Fresh Foods Co."
                            className="w-full"
                        />
                    </Field>

                    <Field label="Contact person (optional)" error={errors.contact_person}>
                        <input
                            value={data.contact_person}
                            onChange={(e) => setData('contact_person', e.target.value)}
                            placeholder="e.g. Sok Dara"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Email (optional)" error={errors.email}>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="e.g. orders@supplier.com"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Phone (optional)" error={errors.phone}>
                        <input
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="e.g. 012 345 678"
                            className="w-full"
                        />
                    </Field>

                    <Field label="Address (optional)" error={errors.address} wide>
                        <textarea
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            placeholder="e.g. No. 12, Street 271, Phnom Penh"
                            rows={2}
                        />
                    </Field>

                    <Field label="Notes (optional)" error={errors.notes} wide>
                        <textarea
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="e.g. Delivers every Monday. Minimum order 20 boxes."
                            rows={2}
                        />
                    </Field>
                </div>

                <div className="ui-form-actions">
                    <button type="submit" disabled={processing}>
                        {editingId !== null ? 'Save' : 'Add supplier'}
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
                            <th>Supplier</th>
                            <th>Contact</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Products</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.length === 0 && (
                            <tr>
                                <td colSpan={6}>
                                    <EmptyState icon="truck" text="No suppliers yet." />
                                </td>
                            </tr>
                        )}

                        {suppliers.map((s) => (
                            <tr key={s.id}>
                                <td>
                                    <div className="ui-cell-main">{s.name}</div>
                                    {s.notes && <div className="ui-cell-sub">{s.notes}</div>}
                                </td>
                                <td>{s.contact_person ?? <span className="ui-muted">-</span>}</td>
                                <td>
                                    {s.email ? (
                                        <a href={`mailto:${s.email}`} className="hover:underline">
                                            {s.email}
                                        </a>
                                    ) : (
                                        <span className="ui-muted">-</span>
                                    )}
                                </td>
                                <td className="whitespace-nowrap">{s.phone ?? <span className="ui-muted">-</span>}</td>
                                <td>
                                    <span className="ui-badge neutral">{s.products_count}</span>
                                </td>
                                <td>
                                    <div className="ui-actions">
                                        <button type="button" onClick={() => startEdit(s)} className="ui-icon-btn" title="Edit">
                                            <Icon name="edit" size={15} />
                                        </button>
                                        <button type="button" onClick={() => remove(s)} className="ui-icon-btn danger" title="Delete">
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
