// Telegram message to the sales manager for a new lead, sent by api/send.js.
// (The leading underscore keeps Vercel from publishing this file as a route.)
//
// Environment variables (Vercel only, never with a VITE_ prefix):
//   TELEGRAM_BOT_TOKEN  from @BotFather
//   TELEGRAM_CHAT_ID    the chat that pressed Start in the bot
// With either one missing nothing is sent. Nothing here ever throws: an alert
// must not change what happens to a request.
//
// The message carries only the reference, product, quantity and country. No
// name, address, phone or message text goes to Telegram.

const ADMIN_URL = 'https://bogotmaster.org/admin';
const TIMEOUT_MS = 4000;

// Anything that could be a link or an address: Telegram would make it tappable.
const LINKISH = /(:\/\/|www\.|@|[\p{L}\d-]{2,}\.\p{L}{2,})/u;

// One line, with no character that Telegram would show as a line break.
const line = (value, max = 160) => {
    const s = String(value || '').replace(/[\s\u0085\u2028\u2029]+/g, ' ').trim();
    if (!s) return '—';
    if (LINKISH.test(s)) return '(left out: looks like a link; see the admin)';
    return s.length > max ? `${s.slice(0, max)}…` : s;
};

function quantityOf(d) {
    const perItem = (d.items || []).map((i) => i.quantity).filter(Boolean).join(', ');
    if (perItem) return perItem;
    if (d.total_quantity) return [d.total_quantity, d.quantity_unit].filter(Boolean).join(' ');
    if (d.quantity) return d.quantity;
    return d.annual_volume ? `${d.annual_volume} a year` : '';
}

/** The alert's text. `failure` is set when the lead's email could not be sent. */
export function alertText(d, { typeLabel, failure, autoReplyFailed } = {}) {
    const products = (d.items || []).map((i) => i.title).filter(Boolean).join(', ') || d.product;
    return [
        failure ? `⚠ LEAD EMAIL FAILED: ${d.reference}` : `New lead ${d.reference}`,
        `Type: ${typeLabel || 'Inquiry'}`,
        `Product: ${line(products)}`,
        `Quantity: ${line(quantityOf(d), 80)}`,
        `Country: ${line(d.destination_country, 80)}`,
        // The mail service's own words, so no link filter: it may name our domain.
        failure ? `Reason: ${failure.replace(/\S+@\S+/g, '[address]').replace(/\s+/g, ' ').slice(0, 200)}` : '',
        failure ? 'No email reached you. Open the admin to read the lead and reply.' : '',
        autoReplyFailed ? 'The automatic reply to the buyer was not sent.' : '',
        ADMIN_URL,
    ].filter(Boolean).join('\n');
}

export async function sendAlert(text) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chat = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chat) return false;
    try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chat, text, link_preview_options: { is_disabled: true } }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        // Only the status is logged: the request's address holds the token.
        if (!res.ok) console.warn('[alert] Telegram answered', res.status);
        return res.ok;
    } catch (e) {
        console.warn('[alert] Telegram not reached:', e.name);
        return false;
    }
}
