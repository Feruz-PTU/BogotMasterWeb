// Tries a restore: puts the newest backup's enquiries into the empty table
// public.restore_test (supabase/phase5-visit-source.sql), reads them back,
// compares, and empties the table again. Live tables are not touched.
//
//   node scripts/restore-test.mjs

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.env.BM_BACKUP_DIR || path.join(homedir(), 'BogotMaster-backups'));
const env = { ...process.env };
if (existsSync(path.join(root, '.env'))) {
    for (const line of readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
        const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
        if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
}

const latest = readdirSync(outDir).filter((n) => /^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}$/.test(n)).sort().pop();
if (!latest) throw new Error(`No backup in ${outDir}`);
const rows = JSON.parse(readFileSync(path.join(outDir, latest, 'inquiries.json'), 'utf8'));

const URL_ = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_ANON_KEY;
async function call(url, options = {}) {
    const res = await fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
    // Only the status: the database's error text can quote a buyer's row.
    if (!res.ok) throw new Error(`${res.status} from ${new URL(url).pathname}`);
    return res;
}
const session = await (await call(`${URL_}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: env.SUPABASE_AGENT_EMAIL, password: env.SUPABASE_AGENT_PASSWORD }),
})).json();
const headers = { apikey: KEY, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' };
const table = `${URL_}/rest/v1/restore_test`;
async function read() {
    const all = [];
    for (;;) {
        const page = await (await call(`${table}?select=*&order=id&limit=1000&offset=${all.length}`, { headers })).json();
        if (!page.length) return all;
        all.push(...page);
    }
}

if (!rows.length) throw new Error(`${latest} holds no enquiries, so there is nothing to try.`);
if ((await read()).length) throw new Error('restore_test is not empty; nothing was changed.');
try {
    await call(table, { method: 'POST', headers, body: JSON.stringify(rows) });
    const back = new Map((await read()).map((r) => [r.id, r]));
    const same = rows.filter((r) => isDeepStrictEqual(back.get(r.id), r)).length;
    console.log(`${latest}: ${same} of ${rows.length} enquiries restored exactly`);
    if (same !== rows.length) process.exitCode = 1;
} finally {
    await call(`${table}?id=not.is.null`, { method: 'DELETE', headers });
}
