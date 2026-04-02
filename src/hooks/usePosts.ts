import { useState, useEffect } from 'react';
import { getPosts, createPost, deletePost, likePost } from '@/utils/storage';

export function usePosts() {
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

    const addPost = async (content: string, userId: string) => {
        const newPost = await createPost(content, userId);
        if (newPost) {
            await loadPosts();
        }
        return newPost;
    };

    const removePost = async (postId: string) => {
        await deletePost(postId);
        await loadPosts();
    };

    const toggleLike = async (postId: string, userId: string) => {
        const result = await likePost(postId, userId);
        await loadPosts();
        return result;
    };

    return { posts, loading, addPost, removePost, toggleLike, refresh: loadPosts };
}