import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

const postsPath = path.join(process.cwd(), 'data', 'posts.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const posts = JSON.parse(fs.readFileSync(postsPath, 'utf-8'));
        const users = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'users.json'), 'utf-8'));

        const postsWithUsers = posts.map((post: any) => ({
            ...post,
            user: users.find((u: any) => u.id === post.userId),
        })).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return res.status(200).json(postsWithUsers);
    }

    if (req.method === 'POST') {
        const { content, userId } = req.body;

        const filterRes = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/filter`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content }),
        });

        const filterResult = await filterRes.json();

        if (!filterResult.approved) {
            return res.status(400).json({ error: filterResult.reason, moderation: filterResult });
        }

        const newPost = {
            id: uuidv4(),
            content,
            userId,
            likes: [],
            createdAt: new Date().toISOString(),
        };

        const posts = JSON.parse(fs.readFileSync(postsPath, 'utf-8'));
        posts.push(newPost);
        fs.writeFileSync(postsPath, JSON.stringify(posts, null, 2));

        res.status(201).json(newPost);
    }
}