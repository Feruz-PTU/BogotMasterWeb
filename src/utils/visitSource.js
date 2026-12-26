/**
 * Where a visit came from, and whether it is one of our own.
 *
 * A link can carry utm_source, utm_medium, utm_campaign or the short ?ref=.
 * The values are read once, from the address the visitor arrived on, and kept
 * in memory only: no cookie and no storage, so they last until the page is
 * closed or reloaded. Tag links by list or listing, never by person.
 *
 * Our own visits: opening any page with ?me=1 marks that browser (the one thing
 * stored, and only in a browser that asked for it), ?me=0 clears the mark.
 * Automated browsers (navigator.webdriver) are never counted.
 */

const OWN_KEY = 'bm_me';
export const SOURCE_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign'];

// A label such as "go4wb" or "dec-mail": anything else is dropped, so a link
// cannot put a sentence or an address into the figures.
const tag = (value) =>
    String(value || '')
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);

/** The tags of a query string: only the ones present. */
export function readSource(search) {
    const q = new URLSearchParams(search);
    const found = {
        utm_source: tag(q.get('utm_source') || q.get('ref')),
        utm_medium: tag(q.get('utm_medium')),
        utm_campaign: tag(q.get('utm_campaign')),
    };
    return Object.fromEntries(Object.entries(found).filter(([, v]) => v));
}

/** "go4wb / listing / jan" for a lead or an event; '' with no tags. */
// Strings only: a lead's data is written by visitors and can hold anything.
export const sourceLabel = (row) =>
    SOURCE_FIELDS.map((f) => row?.[f]).filter((v) => typeof v === 'string' && v).join(' / ').slice(0, 130);

const inBrowser = typeof window !== 'undefined';

// Read when this module loads, before the router can change the address.
const landing = inBrowser ? readSource(window.location.search) : {};

export const visitSource = () => landing;

function markedAsOwn() {
    try {
        const me = new URLSearchParams(window.location.search).get('me');
        if (me === '1') window.localStorage.setItem(OWN_KEY, '1');
        if (me === '0') window.localStorage.removeItem(OWN_KEY);
        return window.localStorage.getItem(OWN_KEY) === '1';
    } catch {
        // Storage can be blocked; such a browser is counted as a visitor.
        return false;
    }
}

const own = inBrowser && (markedAsOwn() || window.navigator.webdriver === true);

/** True in a browser whose actions are left out of the figures. */
export const isOwnVisit = () => own;
