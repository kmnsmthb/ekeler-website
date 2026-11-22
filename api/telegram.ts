import type { VercelRequest, VercelResponse } from '@vercel/node';

const ALLOWED_ORIGINS = [
  'https://ekeler-website.vercel.app',
  'https://ekeler.uz',
  'https://www.ekeler.uz',
];

const MAX_LEN = 500;
const clip = (s: unknown) => String(s ?? '').slice(0, MAX_LEN);

const escapeMd = (text: string) =>
  text.replace(/([_\*\[\]\(\)~`>#+\-=|\{\}\.!])/g, '\\$1');

const cleanPhone = (phone: string) => phone.replace(/[^0-9+]/g, '');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = (req.headers['origin'] as string) || '';
  const isAllowed = ALLOWED_ORIGINS.includes(origin);

  if (isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');
  }

  if (req.method === 'OPTIONS') {
    res.status(isAllowed ? 200 : 403).end();
    return;
  }

  if (!isAllowed) {
    res.status(403).json({ ok: false, error: 'Forbidden' });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error('[Telegram] missing env vars TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
    res.status(500).json({ ok: false, error: 'Server misconfiguration' });
    return;
  }

  const { firstName, lastName, company, phone, description, language } = req.body || {};

  const message = [
    '🎉 *Yangi murojaat*',
    '',
    `👤 *Ism:* ${escapeMd(clip(firstName) || '-')}`,
    `👥 *Familiya:* ${escapeMd(clip(lastName) || '-')}`,
    `🏢 *Kompaniya:* ${escapeMd(clip(company) || '-')}`,
    `📞 *Telefon:* ${phone ? `[${escapeMd(clip(phone))}](tel:${cleanPhone(clip(phone))})` : '-'}`,
    `📝 *Tavsif:* ${escapeMd(clip(description) || '-')}`,
  ].join('\n');

  console.log('[Telegram] sending to chat', chatId, 'lang:', language);

  try {
    const telegramRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'MarkdownV2',
      }),
    });
    const data = (await telegramRes.json()) as { ok: boolean; description?: string };
    if (!telegramRes.ok || !data.ok) {
      res.status(500).json({ ok: false, error: data.description || 'Telegram error' });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[Telegram] error:', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
}
