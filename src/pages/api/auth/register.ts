import type { NextApiRequest, NextApiResponse } from 'next';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

const usersPath = path.join(process.cwd(), 'data', 'users.json');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { username, password } = req.body;

    const users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));

    if (users.find((u: any) => u.username === username)) {
        return res.status(400).json({ error: 'Имя пользователя уже занято' });
    }

    const newUser = {
        id: uuidv4(),
        username,
        password: bcrypt.hashSync(password, 10),
    };

    users.push(newUser);
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

    res.status(201).json({ id: newUser.id, username: newUser.username });
}