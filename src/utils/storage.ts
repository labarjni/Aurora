export async function getPosts() {
    const res = await fetch('/api/posts');
    return res.json();
}

export async function createPost(content: string, userId: string) {
    const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, userId }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Ошибка публикации');
    }

    return res.json();
}

export async function deletePost(postId: string) {
    const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
    return res.ok;
}

export async function likePost(postId: string, userId: string) {
    const res = await fetch('/api/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, userId }),
    });
    return res.json();
}

export async function getComments(postId: string) {
    const res = await fetch(`/api/comments?postId=${postId}`);
    return res.json();
}

export async function addComment(content: string, userId: string, postId: string) {
    const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, userId, postId }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Комментарий не прошёл модерацию');
    }

    return res.json();
}