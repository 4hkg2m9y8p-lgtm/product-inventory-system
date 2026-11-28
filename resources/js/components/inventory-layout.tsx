import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import '../../css/lab.css';
import '../../css/school.css';
import '../../css/footer.css';
import '../../css/auth-nav.css';
import '../../css/ui.css';

type Theme = 'school' | 'lab';

const THEME: Theme = 'lab';

const brands: Record<Theme, string> = {
    school: '✏️ Inventory',
    lab: 'Inventory Lab',
};

type NavLink = { href: string; label: string; adminOnly?: boolean };

type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'customer';
} | null;

const allLinks: NavLink[] = [
    { href: '/', label: 'Home' },
    { href: '/summary', label: 'Summary', adminOnly: true },
    { href: '/products', label: 'Products' },
    { href: '/categories', label: 'Categories' },
    { href: '/suppliers', label: 'Suppliers', adminOnly: true },
    { href: '/locations', label: 'Locations', adminOnly: true },
];

export default function InventoryLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const path = page.url.split('?')[0];
    const user = (page.props as unknown as { auth?: { user: AuthUser } }).auth?.user ?? null;
    const isAdmin = user?.role === 'admin';

    const links = allLinks.filter((l) => !l.adminOnly || isAdmin);

    function isActive(href: string) {
        return href === '/' ? path === '/' : path.startsWith(href);
    }

    function linkClass(href: string) {
        return isActive(href) ? `${THEME}-nav-link active` : `${THEME}-nav-link`;
    }

    return (
        <div className={`${THEME}-app`}>
            <nav className={`${THEME}-nav`}>
                <div className={`${THEME}-nav-inner`}>
                    <span className={`${THEME}-brand`}>{brands[THEME]}</span>

                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className={linkClass(l.href)}>
                            {l.label}
                        </Link>
                    ))}

                    <div className="nav-right">
                        {user ? (
                            <>
                                <span className="nav-user">
                                    {user.name}
                                    <span className={`nav-role nav-role-${user.role}`}>{user.role}</span>
                                </span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className={`${THEME}-nav-link nav-logout`}
                                >
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className={linkClass('/login')}>
                                    Log in
                                </Link>
                                <Link href="/register" className={linkClass('/register')}>
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            <main className={`${THEME}-main`}>{children}</main>

            <footer className={`${THEME}-footer`}>
                <div className={`${THEME}-footer-inner`}>
                    <div className={`${THEME}-footer-brand`}>{brands[THEME]}</div>
                    <p className={`${THEME}-footer-text`}>
                        Track your products, categories, suppliers, locations and stock levels in one place.
                    </p>
                </div>

                <div className={`${THEME}-footer-bottom`}>
                    <div className={`${THEME}-footer-bottom-inner`}>
                        <span>© {new Date().getFullYear()} Backend Web Development</span>
                        <span>Built with Laravel, React and Inertia</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}