import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InventoryLayout from '../../components/inventory-layout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(e: FormEvent) {
        e.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <InventoryLayout>
            <Head title="Register" />

            <div className="mx-auto max-w-md">
                <h1 className="text-2xl font-bold">Create account</h1>
                <p className="mt-2 text-gray-600">Register as a customer to start ordering.</p>

                <form onSubmit={submit} noValidate className="mt-6 space-y-4 rounded border bg-white p-6 shadow-sm">
                    <div>
                        <label>Name</label>
                        <input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Your name"
                            autoComplete="name"
                            autoFocus
                            className="w-full"
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                    </div>

                    <div>
                        <label>Email</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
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
                            placeholder="At least 8 characters"
                            autoComplete="new-password"
                            className="w-full"
                        />
                        {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                    </div>

                    <div>
                        <label>Confirm password</label>
                        <input
                            type="password"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            placeholder="Type it again"
                            autoComplete="new-password"
                            className="w-full"
                        />
                    </div>

                    <button type="submit" disabled={processing} className="w-full">
                        {processing ? 'Creating account...' : 'Register'}
                    </button>

                    <p className="text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-teal-700 underline">
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </InventoryLayout>
    );
}