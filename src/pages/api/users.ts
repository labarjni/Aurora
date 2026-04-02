import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';

const usersPath = path.join(process.cwd(), 'data', 'users.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));

    const safeUsers = users.map((user: any) => ({
        id: user.id,
        username: user.username
    }));

    res.status(200).json(safeUsers);
}