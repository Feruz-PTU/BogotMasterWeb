// Weekly backup of the database and the uploaded photos, to a private folder on
// this PC. Works on Supabase's free plan: it reads through the normal API with
// the admin account in .env (SUPABASE_AGENT_EMAIL / _PASSWORD).
//
//   node scripts/backup.mjs
//
// The files hold buyers' personal data. They go outside the repository (the
// repository is public): BM_BACKUP_DIR, or BogotMaster-backups in the user's
// home folder. The newest 26 copies are kept; older ones are deleted.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.env.BM_BACKUP_DIR || path.join(homedir(), 'BogotMaster-backups'));
const KEEP = 26;
const PAGE = 1000;
// Table and the column that gives a stable order for reading it in pages.
const TABLES = { inquiries: 'id', products: 'slug', settings: 'id', faq: 'slug', stats: 'id', events: 'id' };
const BUCKETS = ['products', 'gallery'];

const env = { ...process.env };
if (existsSync(path.join(root, '.env'))) {
    for (const line of readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
        const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
        if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
}
const URL_ = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_ANON_KEY;

async function call(url, options = {}) {
    const res = await fetch(url, { ...options, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`${res.status} from ${new URL(url).pathname}: ${(await res.text()).slice(0, 200)}`);
    return res;
}

async function signIn() {
    if (!URL_ || !KEY || !env.SUPABASE_AGENT_EMAIL || !env.SUPABASE_AGENT_PASSWORD) {
        throw new Error('.env needs the two VITE_SUPABASE_ values and SUPABASE_AGENT_EMAIL / SUPABASE_AGENT_PASSWORD.');
    }
    const res = await call(`${URL_}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: env.SUPABASE_AGENT_EMAIL, password: env.SUPABASE_AGENT_PASSWORD }),
    });
    return { apikey: KEY, Authorization: `Bearer ${(await res.json()).access_token}` };
}

async function readTable(headers, table, order) {
    const rows = [];
    // Read until a page comes back empty: the project may answer with fewer
    // rows than asked for.
    for (;;) {
        const page = await (await call(`${URL_}/rest/v1/${table}?select=*&order=${order}&limit=${PAGE}&offset=${rows.length}`, { headers })).json();
        if (!page.length) return rows;
        rows.push(...page);
    }
}

/** Every file of a bucket, folders included. */
async function listFiles(headers, bucket, prefix = '') {
    const files = [];
    for (let offset = 0; ; offset += PAGE) {
        const page = await (await call(`${URL_}/storage/v1/object/list/${bucket}`, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ prefix, limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } }),
        })).json();
        for (const entry of page) {
            const name = prefix ? `${prefix}/${entry.name}` : entry.name;
            if (entry.id) files.push(name);
            else files.push(...await listFiles(headers, bucket, name));
        }
        if (page.length < PAGE) return files;
    }
}

// Photos are kept once, not in every dated copy: only new ones are downloaded.
async function savePhotos(headers) {
    let added = 0;
    const missing = [];
    for (const bucket of BUCKETS) {
        const base = path.join(outDir, 'photos', bucket);
        for (const name of await listFiles(headers, bucket)) {
            const target = path.resolve(base, name);
            if (!target.startsWith(base + path.sep) || existsSync(target)) continue;
            // A file that cannot be read is named in the log; the rest go on.
            const get = (key) => call(`${URL_}/storage/v1/object/${bucket}/${key.split('/').map(encodeURIComponent).join('/')}`, { headers });
            try {
                // The listing puts folders that differ only in case under one
                // name (Slice-B, slice-b), so the lowercase path is tried too.
                const res = await get(name).catch(() => get(name.replace(/^[^/]+(?=\/)/, (folder) => folder.toLowerCase())));
                mkdirSync(path.dirname(target), { recursive: true });
                // Written aside first, so a cut-off run leaves no half a photo
                // that later runs would take as saved.
                writeFileSync(`${target}.part`, Buffer.from(await res.arrayBuffer()));
                renameSync(`${target}.part`, target);
                added++;
            } catch {
                missing.push(`${bucket}/${name}`);
            }
        }
    }
    return { added, missing };
}

async function main() {
    const inside = path.relative(root, outDir);
    if (!inside.startsWith('..') && !path.isAbsolute(inside)) throw new Error('The backup folder must be outside the repository: it is public.');

    const headers = await signIn();
    // A signed-in account that is not the admin would read empty tables and
    // make a backup with no leads in it, so that is checked first.
    const isAdmin = await (await call(`${URL_}/rest/v1/rpc/is_admin`, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: '{}' })).json();
    if (isAdmin !== true) throw new Error('This account is not the admin, so the enquiries cannot be read.');

    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    const temp = path.join(outDir, `.partial-${stamp}`);
    mkdirSync(temp, { recursive: true });
    const counts = {};
    for (const [table, order] of Object.entries(TABLES)) {
        const rows = await readTable(headers, table, order);
        counts[table] = rows.length;
        writeFileSync(path.join(temp, `${table}.json`), JSON.stringify(rows, null, 1));
    }
    writeFileSync(path.join(temp, 'counts.json'), JSON.stringify(counts, null, 1));
    const done = path.join(outDir, stamp);
    rmSync(done, { recursive: true, force: true });
    renameSync(temp, done);

    const { added, missing } = await savePhotos(headers);

    const dated = readdirSync(outDir).filter((n) => /^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}$/.test(n)).sort();
    for (const old of dated.slice(0, -KEEP)) rmSync(path.join(outDir, old), { recursive: true, force: true });

    const summary = `${done} · ${Object.entries(counts).map(([t, n]) => `${t} ${n}`).join(', ')} · ${added} new photos`;
    if (missing.length) throw new Error(`${summary} · could not be read: ${missing.join(', ')}`);
    return summary;
}

mkdirSync(outDir, { recursive: true });
const log = (text) => {
    console.log(text);
    appendFileSync(path.join(outDir, 'backup.log'), `${new Date().toISOString()} ${text}\n`);
};
main().then((summary) => log(`OK ${summary}`)).catch((e) => {
    log(`FAILED ${e.message}`);
    process.exitCode = 1;
});
