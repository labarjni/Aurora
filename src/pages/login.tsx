import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const result = await login(username, password);
        if (result.success) {
            router.push('/');
        } else {
            setError(result.error || 'Ошибка входа');
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="card w-full max-w-md">
                <h1 className="text-3xl font-light mb-8 text-center">Вход</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="Имя пользователя"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="input"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="input"
                        required
                    />
                    {error && <p className="text-nord-error text-sm">{error}</p>}
                    <button type="submit" className="btn-primary">
                        Войти
                    </button>
                </form>
                <p className="mt-4 text-center text-nord-muted">
                    Нет аккаунта?{' '}
                    <Link href="/register" className="text-nord-accent hover:underline">
                        Зарегистрироваться
                    </Link>
                </p>
            </div>
        </div>
    );
}