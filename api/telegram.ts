const ALLOWED_ORIGINS = [
  'https://ekeler-website.vercel.app',
  'https://ekeler.uz',
  'https://www.ekeler.uz',
];

const escapeMd = (text: string) =>
  text.replace(/([_\*\[\]\(\)~`>#+\-=|\{\}\.!])/g, '\\$1');

const cleanPhone = (phone: string) => phone.replace(/[^0-9+]/g, '');

export default async function handler(req: any, res: any) {
  const origin = req.headers['origin'] || '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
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
    `👤 *Ism:* ${escapeMd(String(firstName || '-'))}`,
    `👥 *Familiya:* ${escapeMd(String(lastName || '-'))}`,
    `🏢 *Kompaniya:* ${escapeMd(String(company || '-'))}`,
    `📞 *Telefon:* ${phone ? `[${escapeMd(String(phone))}](tel:${cleanPhone(String(phone))})` : '-'}`,
    `📝 *Tavsif:* ${escapeMd(String(description || '-'))}`,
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
