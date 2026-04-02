import type { NextApiRequest, NextApiResponse } from 'next';
import GigaChat from 'gigachat';
import { Agent } from 'node:https';
import fs from 'fs';
import path from 'path';

const configPath = path.join(process.cwd(), 'data', 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

const httpsAgent = new Agent({
    rejectUnauthorized: false,
});

let client: any = null;

function getClient() {
    if (!client) {
        console.log('[DEBUG] Инициализация клиента GigaChat...');
        client = new GigaChat({
            timeout: 60,
            model: 'GigaChat',
            credentials: process.env.GIGACHAT_CREDENTIALS || '',
            httpsAgent: httpsAgent,
            dangerouslyAllowBrowser: false,
        });
        console.log('[DEBUG] Клиент создан');
    }
    return client;
}

const moderationPrompt = `Ты — модератор контента. Проверь следующий пост по критериям:

Запрещенные ключевые слова: ${config.filtration.blockedKeywords.join(', ')}
Запрещенные категории: ${config.filtration.blockedCategories.join(', ')}
Порог токсичности: ${config.filtration.toxicityThreshold}
Порог языка ненависти: ${config.filtration.hateSpeechThreshold}
Порог насилия: ${config.filtration.violenceThreshold}

Ответь в формате JSON без дополнительного текста:
{
  "approved": true/false,
  "reason": "причина отклонения если approved=false",
  "scores": {
    "toxicity": число от 0 до 1,
    "hateSpeech": число от 0 до 1,
    "violence": число от 0 до 1
  },
  "blockedKeywords": ["найденные запрещенные слова"]
}

Проверяемый пост:`;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    console.log('[DEBUG] === НАЧАЛО ЗАПРОСА ===');
    console.log('[DEBUG] Метод:', req.method);

    if (req.method !== 'POST') {
        console.log('[DEBUG] Неверный метод, возвращаю 405');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { content } = req.body;
    console.log('[DEBUG] Текст для проверки:', content);
    console.log('[DEBUG] Длина текста:', content?.length);

    if (!config.filtration.moderationEnabled) {
        console.log('[DEBUG] Модерация отключена в конфиге');
        return res.status(200).json({ approved: true });
    }

    console.log('[DEBUG] Проверяем credentials:', process.env.GIGACHAT_CREDENTIALS ? 'Есть' : 'НЕТ!');

    if (!process.env.GIGACHAT_CREDENTIALS) {
        console.error('[DEBUG] ОШИБКА: Нет GIGACHAT_CREDENTIALS в .env.local');
        return res.status(200).json({ approved: true, warning: 'Нет ключа API' });
    }

    try {
        const giga = getClient();
        console.log('[DEBUG] Отправляем запрос в GigaChat...');
        console.log('[DEBUG] Промпт:', moderationPrompt.substring(0, 200) + '...');

        const startTime = Date.now();

        const response = await giga.chat({
            messages: [
                {
                    role: 'system',
                    content: 'Ты строгий модератор. Отвечай только JSON. Будь максимально точным и объективным.'
                },
                {
                    role: 'user',
                    content: `${moderationPrompt}\n\n"${content}"`
                }
            ],
            temperature: 0.1,
            max_tokens: 500,
        });

        const endTime = Date.now();
        console.log('[DEBUG] Запрос выполнен за', endTime - startTime, 'мс');
        console.log('[DEBUG] Ответ от GigaChat:', JSON.stringify(response, null, 2));

        const resultText = response.choices[0]?.message?.content || '';
        console.log('[DEBUG] Текст ответа:', resultText);

        const jsonMatch = resultText.match(/\{[\s\S]*\}/);

        if (!jsonMatch) {
            console.log('[DEBUG] Не найден JSON в ответе');
            return res.status(200).json({ approved: true, warning: 'Не удалось проверить' });
        }

        console.log('[DEBUG] Найден JSON:', jsonMatch[0]);
        const result = JSON.parse(jsonMatch[0]);
        console.log('[DEBUG] Распарсенный результат:', result);

        const isApproved = result.approved &&
            result.scores.toxicity <= config.filtration.toxicityThreshold &&
            result.scores.hateSpeech <= config.filtration.hateSpeechThreshold &&
            result.scores.violence <= config.filtration.violenceThreshold;

        console.log('[DEBUG] Итоговое решение:', isApproved ? 'ОДОБРЕНО' : 'ОТКЛОНЕНО');
        console.log('[DEBUG] Пороги - токсичность:', config.filtration.toxicityThreshold,
            'язык вражды:', config.filtration.hateSpeechThreshold,
            'насилие:', config.filtration.violenceThreshold);

        res.status(200).json({
            approved: isApproved,
            reason: isApproved ? null : result.reason || 'Контент не прошел модерацию',
            scores: result.scores,
            blockedKeywords: result.blockedKeywords || [],
        });
    } catch (error: any) {
        console.error('[DEBUG] === ОШИБКА ===');
        console.error('[DEBUG] Сообщение:', error?.message);
        console.error('[DEBUG] Код:', error?.code);
        console.error('[DEBUG] Полный error:', error);

        if (error?.response?.data) {
            console.error('[DEBUG] Данные ответа:', error.response.data);
        }

        res.status(200).json({
            approved: true,
            warning: 'Ошибка модерации: ' + (error?.message || 'неизвестная ошибка'),
            debug: { code: error?.code }
        });
    }
}