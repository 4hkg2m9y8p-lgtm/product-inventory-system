import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InventoryLayout from '../../components/inventory-layout';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <InventoryLayout>
            <Head title="Log in" />

            <div className="mx-auto max-w-md">
                <h1 className="text-2xl font-bold">Log in</h1>
                <p className="mt-2 text-gray-600">Welcome back. Enter your email and password.</p>

                <form onSubmit={submit} noValidate className="mt-6 space-y-4 rounded border bg-white p-6 shadow-sm">
                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
                            autoFocus
                            className="w-full"
                        />
                        {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                    </div>

                    <div>
                        <label>Password</label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Your password"
                            autoComplete="current-password"
                            className="w-full"
                        />
                        {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                    </div>

                    <button type="submit" disabled={processing} className="w-full">
                        {processing ? 'Logging in...' : 'Log in'}
                    </button>

                    <p className="text-center text-sm text-gray-600">
                        No account yet?{' '}
                        <Link href="/register" className="font-semibold text-teal-700 underline">
                            Register
                        </Link>
                    </p>
                </form>
            </div>
        </InventoryLayout>
    );
}