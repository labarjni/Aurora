import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const postsPath = path.join(process.cwd(), 'data', 'posts.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { id } = req.query;
    const posts = JSON.parse(fs.readFileSync(postsPath, 'utf-8'));
    const postIndex = posts.findIndex((p: any) => p.id === id);

    if (postIndex === -1) {
        return res.status(404).json({ error: 'Post not found' });
    }

    if (req.method === 'DELETE') {
        posts.splice(postIndex, 1);
        fs.writeFileSync(postsPath, JSON.stringify(posts, null, 2));
        return res.status(200).json({ success: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
}