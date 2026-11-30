import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

type Props = {
    title: string;
    description: string;
    adminPath: string;
};

export default function AdminLogin({ title, description, adminPath }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/${adminPath}/login`, {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen flex items-center justify-center bg-[#152B4D] px-4">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[#FAB40A] text-[#1E3A66] text-2xl font-extrabold mb-4">
                            D
                        </div>
                        <h1 className="text-2xl font-semibold text-white mb-2">{title}</h1>
                        <p className="text-sm text-white/70">{description}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <form onSubmit={submit} className="space-y-5">
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    autoComplete="username"
                                    autoFocus
                                />
                                {errors.email && (
                                    <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    autoComplete="current-password"
                                />
                                {errors.password && (
                                    <p className="text-xs text-red-600 mt-1">{errors.password}</p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(v) => setData('remember', Boolean(v))}
                                />
                                <Label htmlFor="remember" className="text-sm">
                                    Keep me signed in
                                </Label>
                            </div>

                            <Button type="submit" className="w-full" disabled={processing}>
                                {processing ? 'Signing in…' : 'Sign in'}
                            </Button>
                        </form>
                    </div>

                    <p className="mt-6 text-center text-xs text-white/50">
                        Authorised personnel only. All access attempts are logged.
                    </p>
                </div>
            </div>
        </>
    );
}