import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const postsPath = path.join(process.cwd(), 'data', 'posts.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { postId, userId } = req.body;
    const posts = JSON.parse(fs.readFileSync(postsPath, 'utf-8'));
    const post = posts.find((p: any) => p.id === postId);

    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(userId);

    if (likeIndex === -1) {
        post.likes.push(userId);
    } else {
        post.likes.splice(likeIndex, 1);
    }

    fs.writeFileSync(postsPath, JSON.stringify(posts, null, 2));
    res.status(200).json({ likes: post.likes, liked: likeIndex === -1 });
}