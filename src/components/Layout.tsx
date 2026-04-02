import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';

export function Layout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const router = useRouter();

    return (
        <div className="min-h-screen">
            <nav className="bg-nord-panel border-b border-nord-muted/20 sticky top-0 z-50 backdrop-blur-sm bg-nord-panel/95">
                <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="text-xl font-light tracking-wide hover:text-nord-accent transition">
                        Aurora
                    </Link>

                    <div className="flex gap-4 items-center">
                        {user ? (
                            <>
                                <Link href={`/profile/${user.username}`} className="hover:text-nord-accent transition">
                                    Профиль
                                </Link>
                                <button onClick={logout} className="hover:text-nord-error transition">
                                    Выйти
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="hover:text-nord-accent transition">
                                    Войти
                                </Link>
                                <Link href="/register" className="px-4 py-2 bg-nord-accent text-nord-bg rounded-lg hover:opacity-90 transition">
                                    Регистрация
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    );
}