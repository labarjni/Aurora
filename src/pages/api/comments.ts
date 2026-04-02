import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

const commentsPath = path.join(process.cwd(), 'data', 'comments.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method === 'GET') {
        const { postId } = req.query;
        const comments = JSON.parse(fs.readFileSync(commentsPath, 'utf-8'));
        const users = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'users.json'), 'utf-8'));

        const postComments = comments
            .filter((c: any) => c.postId === postId)
            .map((c: any) => ({
                ...c,
                user: users.find((u: any) => u.id === c.userId),
            }))
            .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        return res.status(200).json(postComments);
    }

    if (req.method === 'POST') {
        const { content, userId, postId } = req.body;

        const filterRes = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/filter`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content }),
        });

        const filterResult = await filterRes.json();

        if (!filterResult.approved) {
            return res.status(400).json({
                error: filterResult.reason,
                moderation: filterResult,
                message: 'Комментарий не прошёл модерацию'
            });
        }

        const newComment = {
            id: uuidv4(),
            content,
            userId,
            postId,
            createdAt: new Date().toISOString(),
        };

        const comments = JSON.parse(fs.readFileSync(commentsPath, 'utf-8'));
        comments.push(newComment);
        fs.writeFileSync(commentsPath, JSON.stringify(comments, null, 2));

        res.status(201).json(newComment);
    }
}