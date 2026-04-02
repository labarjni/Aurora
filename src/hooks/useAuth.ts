import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

interface User {
    id: string;
    username: string;
}

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
    }, []);

    const login = async (username: string, password: string) => {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        if (res.ok) {
            const userData = await res.json();
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            return { success: true };
        }

        const error = await res.json();
        return { success: false, error: error.error };
    };

    const register = async (username: string, password: string) => {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        if (res.ok) {
            const userData = await res.json();
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            return { success: true };
        }

        const error = await res.json();
        return { success: false, error: error.error };
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        router.push('/');
    };

    return { user, login, register, logout };
}