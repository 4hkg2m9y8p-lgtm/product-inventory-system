import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

/* ---------- Icons (small inline SVGs, no extra package needed) ---------- */

const paths = {
    box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
    tag: 'M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8zM7.5 7.5h.01',
    truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7M5.5 21a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18.5 21a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
    pin: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z',
    users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
    layers: 'M12 2l10 5-10 5L2 7l10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
    dollar: 'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
    trend: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6',
    alert: 'M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0zM12 9v4M12 17h.01',
    clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
    x: 'M18 6L6 18M6 6l12 12',
    edit: 'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
    trash: 'M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6',
    search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    chart: 'M18 20V10M12 20V4M6 20v-6',
    noSupplier: 'M1 1l22 22M16 16H1V3h9M16 8h4l3 3v5M5.5 21a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
    up: 'M18 15l-6-6-6 6',
    down: 'M6 9l6 6 6-6',
    sort: 'M8 9l4-4 4 4M16 15l-4 4-4-4',
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={paths[name]} />
        </svg>
    );
}

/* ---------- Page header ---------- */

export function PageHeader({
    eyebrow,
    title,
    subtitle,
    children,
}: {
    eyebrow?: string;
    title: string;
    subtitle?: string;
    children?: ReactNode;
}) {
    return (
        <div className="ui-page-head">
            <div>
                {eyebrow && <div className="ui-eyebrow">{eyebrow}</div>}
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
            </div>
            {children && <div className="flex gap-2">{children}</div>}
        </div>
    );
}

/* ---------- Stat card ---------- */

export type Tone = 'teal' | 'blue' | 'violet' | 'amber' | 'red' | 'slate' | 'green';

export function Stat({
    icon,
    label,
    value,
    note,
    tone = 'teal',
}: {
    icon: IconName;
    label: string;
    value: string;
    note?: string;
    tone?: Tone;
}) {
    return (
        <div className={`ui-stat tone-${tone}`}>
            <div className="ui-stat-icon">
                <Icon name={icon} size={20} />
            </div>
            <div>
                <div className="ui-stat-label">{label}</div>
                <div className="ui-stat-value">{value}</div>
                {note && <div className="ui-stat-note">{note}</div>}
            </div>
        </div>
    );
}

/* ---------- Stock + expiry badges ---------- */

export function stockStatus(stock: number, lowStockThreshold: number) {
    if (stock === 0) {
        return { label: 'Out of stock', className: 'out' };
    }
    if (stock <= lowStockThreshold) {
        return { label: 'Low stock', className: 'low' };
    }
    return { label: 'In stock', className: 'in' };
}

export function StockBadge({ stock, lowStockThreshold }: { stock: number; lowStockThreshold: number }) {
    const s = stockStatus(stock, lowStockThreshold);

    return <span className={`ui-badge ${s.className}`}>{s.label}</span>;
}

/** Whole days from today until the date (negative = already past). */
export function daysUntil(date: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${date}T00:00:00`);

    return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function ExpiryBadge({ date, warningDays }: { date: string | null; warningDays: number }) {
    if (!date) {
        return null;
    }

    const days = daysUntil(date);

    if (days < 0) {
        return <span className="ui-badge expired">Expired</span>;
    }
    if (days <= warningDays) {
        return <span className="ui-badge expiring">{days === 0 ? 'Expires today' : `Expires in ${days}d`}</span>;
    }
    return null;
}

/* ---------- Pagination (works with Laravel's paginate()) ---------- */

export type PageLink = { url: string | null; label: string; active: boolean };

export type Paginated<T> = {
    data: T[];
    links: PageLink[];
    from: number | null;
    to: number | null;
    total: number;
};

function cleanLabel(label: string) {
    return label.replace('&laquo;', '‹').replace('&raquo;', '›').replace('Previous', '').replace('Next', '').trim();
}

export function Pagination({ page }: { page: Paginated<unknown> }) {
    if (page.total === 0) {
        return null;
    }

    return (
        <div className="ui-pagination">
            <span>
                Showing <strong>{page.from}</strong>–<strong>{page.to}</strong> of <strong>{page.total}</strong>
            </span>

            {page.links.length > 3 && (
                <div className="ui-pages">
                    {page.links.map((l, i) =>
                        l.url ? (
                            <Link
                                key={i}
                                href={l.url}
                                preserveScroll
                                className={`ui-page ${l.active ? 'active' : ''}`}
                            >
                                {cleanLabel(l.label)}
                            </Link>
                        ) : (
                            <span key={i} className="ui-page disabled">
                                {cleanLabel(l.label)}
                            </span>
                        ),
                    )}
                </div>
            )}
        </div>
    );
}

/* ---------- Empty state ---------- */

export function EmptyState({ icon = 'box', text }: { icon?: IconName; text: string }) {
    return (
        <div className="ui-empty">
            <Icon name={icon} size={36} />
            <p>{text}</p>
        </div>
    );
}

/* ---------- Form field wrapper ---------- */

export function Field({
    label,
    error,
    hint,
    wide = false,
    children,
}: {
    label: string;
    error?: string;
    hint?: string;
    wide?: boolean;
    children: ReactNode;
}) {
    return (
        <div className={wide ? 'ui-span-all' : undefined}>
            <label>{label}</label>
            {children}
            {error ? <p className="ui-error">{error}</p> : hint ? <p className="ui-hint">{hint}</p> : null}
        </div>
    );
}

/* ---------- Money ---------- */

export function money(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === '') {
        return '-';
    }

    return Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
