import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CommentSection } from './CommentSection';
import { getComments } from '@/utils/storage';
import { useAuth } from '@/hooks/useAuth';

interface PostCardProps {
    post: any;
    onDelete?: () => void;
}

export function PostCard({ post, onDelete }: PostCardProps) {
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState<any[]>([]);
    const { user } = useAuth();

    useEffect(() => {
        if (user && post.likes) {
            setLiked(post.likes.includes(user.id));
        }
        loadComments();
    }, [post.id, user]);

    const loadComments = async () => {
        const postComments = await getComments(post.id);
        setComments(postComments);
    };

    const handleLike = async () => {
        if (!user) return;

        const res = await fetch('/api/like', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ postId: post.id, userId: user.id }),
        });

        const data = await res.json();
        setLiked(data.liked);
        setLikesCount(data.likes.length);
    };

    const handleDelete = async () => {
        if (!user || user.id !== post.userId) return;
        if (confirm('Удалить пост?')) {
            await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
            onDelete?.();
        }
    };

    return (
        <div className="card">
            <div className="flex justify-between items-start mb-4">
                <Link href={`/profile/${post.user?.username}`} className="font-medium hover:text-nord-accent transition">
                    @{post.user?.username}
                </Link>
                {user?.id === post.userId && (
                    <button onClick={handleDelete} className="text-nord-error hover:opacity-70 text-sm">
                        Удалить
                    </button>
                )}
            </div>

            <p className="text-nord-text mb-4 whitespace-pre-wrap">{post.content}</p>

            <div className="flex gap-6 text-nord-muted">
                <button onClick={handleLike} className={`flex items-center gap-1 transition ${liked ? 'text-nord-error' : 'hover:text-nord-accent'}`}>
                    ❤️ {likesCount}
                </button>
                <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1 hover:text-nord-accent transition">
                    💬 {comments.length}
                </button>
            </div>

            {showComments && (
                <CommentSection postId={post.id} onCommentAdded={loadComments} />
            )}
        </div>
    );
}