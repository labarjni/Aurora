import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { PostCard } from '@/components/PostCard';
import { getPosts } from '@/utils/storage';

interface User {
    id: string;
    username: string;
}

export default function Profile() {
    const router = useRouter();
    const { username } = router.query;
    const [user, setUser] = useState<User | null>(null);
    const [userPosts, setUserPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (!username) return;

            setLoading(true);

            const usersRes = await fetch('/api/users');
            const users = await usersRes.json();
            const foundUser = users.find((u: any) => u.username === username);
            setUser(foundUser);

            if (foundUser) {
                const allPosts = await getPosts();
                setUserPosts(allPosts.filter((p: any) => p.userId === foundUser.id));
            }

            setLoading(false);
        };

        loadData();
    }, [username]);

    if (loading) {
        return <div className="text-center py-20 text-[#81A1C1]">Загрузка...</div>;
    }

    if (!user) {
        return <div className="text-center py-20 text-[#81A1C1]">Пользователь не найден</div>;
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-[#3B4252] rounded-2xl p-6 shadow-lg mb-6 text-center">
                <div className="w-24 h-24 bg-[#88C0D0] rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-light text-[#2E3440]">
                    {user.username[0].toUpperCase()}
                </div>
                <h1 className="text-2xl font-light text-[#E5E9F0]">@{user.username}</h1>
                <p className="text-[#81A1C1] mt-2">Постов: {userPosts.length}</p>
            </div>

            <div className="space-y-6">
                {userPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                ))}
            </div>
        </div>
    );
}