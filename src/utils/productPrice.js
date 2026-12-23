/**
 * A product's indicative price, as stored in `product.price`:
 *   { value: 1350, currency: 'USD', unit: 't', basis: 'FCA', updated: '2026-12-23' }
 * No `price` means "on request" and the site shows nothing. One number serves
 * every language. The first entry of each list below is the default.
 *
 * Used by the admin (reading what was typed), the pages, the meta
 * descriptions, the structured data and the prerender, so it stays free of
 * browser-only code.
 */

export const PRICE_CURRENCIES = ['USD', 'EUR'];
export const PRICE_UNITS = ['t', 'kg'];
/** Terms that need no destination: a CIF or DAP price means nothing without one. */
export const PRICE_BASES = ['FCA', 'EXW'];

/** Prices outside these bounds are a unit mix-up (1350 per kg, 1.35 per tonne). */
const LIMITS = { kg: [0.05, 100], t: [50, 100000] };

const oneOf = (list, value) => (list.includes(value) ? value : list[0]);

/** "1,35" or "1.35" or "1 350" → a number with at most two decimals, else NaN. */
function toNumber(value) {
    const text = String(value ?? '').replace(/[\s\u00a0]/g, '');
    if (!/^\d+([.,]\d{1,2})?$/.test(text)) return NaN;
    return Number(text.replace(',', '.'));
}

/** The form's fields (all text) for a stored price, or for none. */
export function priceDraft(price) {
    return {
        value: String(price?.value ?? ''),
        currency: oneOf(PRICE_CURRENCIES, price?.currency),
        unit: oneOf(PRICE_UNITS, price?.unit),
        basis: oneOf(PRICE_BASES, price?.basis),
    };
}

/** Reads the form's fields: { price } (null when empty) or { error }. */
export function readPrice(input) {
    const d = priceDraft(input);
    if (!d.value.trim()) return { price: null };

    const value = toNumber(d.value);
    if (Number.isNaN(value)) {
        return { error: 'Use a number with up to two decimals, e.g. 1350 or 1.35.' };
    }
    const [min, max] = LIMITS[d.unit];
    if (value < min || value > max) {
        return { error: `Check the unit: this is a price per ${d.unit === 'kg' ? 'kilogram' : 'tonne'}.` };
    }

    return { price: { value, currency: d.currency, unit: d.unit, basis: d.basis } };
}

/** True when two prices show the same thing (the date does not count). */
export function samePrice(a, b) {
    const x = priceDraft(a);
    const y = priceDraft(b);
    if (!x.value && !y.value) return true;
    return Object.keys(x).every((key) => x[key] === y[key]);
}

/** The price to save: null when empty, dated `today` unless it is unchanged. */
export function datedPrice(price, previous, today) {
    if (!price) return null;
    return { ...price, updated: samePrice(price, previous) && previous?.updated ? previous.updated : today };
}

/** A stored price that is fit to show, or null. */
export function validPrice(product) {
    const { price } = readPrice(product?.price);
    return price ? { ...price, updated: product.price.updated } : null;
}

// Written out by hand rather than with Intl: the page is rendered in Node and
// again in the browser, and the two must produce the same text (utils/dates.js).
function amount(value, decimals, language) {
    const [whole, fraction] = value.toFixed(decimals).split('.');
    const ru = language === 'ru';
    const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ru ? '\u00a0' : ',');
    return fraction ? `${grouped}${ru ? ',' : '.'}${fraction}` : grouped;
}

/** "USD 1,350/MT", in Russian "1 350 USD/т". */
export function priceText(price, t, language) {
    const decimals = price.unit === 't' && Number.isInteger(price.value) ? 0 : 2;
    const figure = amount(price.value, decimals, language);
    const unit = t(`price_unit_${price.unit}`);
    return language === 'ru'
        ? `${figure}\u00a0${price.currency}/${unit}`
        : `${price.currency}\u00a0${figure}/${unit}`;
}
