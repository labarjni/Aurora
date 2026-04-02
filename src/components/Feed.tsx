import { useState, useEffect } from 'react';
import { PostCard } from './PostCard';
import { getPosts } from '@/utils/storage';

export function Feed() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadPosts = async () => {
        setLoading(true);
        const data = await getPosts();
        setPosts(data);
        setLoading(false);
    };

    useEffect(() => {
        loadPosts();
    }, []);

    if (loading) {
        return <div className="text-center py-20 text-nord-muted">Загрузка...</div>;
    }

    if (posts.length === 0) {
        return <div className="text-center py-20 text-nord-muted">Нет постов. Будьте первым!</div>;
    }

    return (
        <div className="space-y-6">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} onDelete={loadPosts} />
            ))}
        </div>
    );
}