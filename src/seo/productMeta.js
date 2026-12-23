/**
 * Unique page titles and meta descriptions for product pages.
 *
 * Every value here is read from the product's own data in Supabase. Nothing
 * is invented: if a spec is missing it is simply left out of the sentence.
 *
 * Why this exists: product descriptions in the database are 32-81 characters
 * and several are near-identical ("cut into sticks of standard calibre",
 * "cut into sticks selected by size"). Used directly as meta descriptions,
 * search engines read a dozen near-duplicate thin pages. Folding the real
 * specifications in makes each one distinct and genuinely informative.
 */

import { validPrice, priceText } from '../utils/productPrice.js';
import { cutSizeLabel } from '../utils/productFacts.js';

const MAX_DESCRIPTION = 155;

const isLicorice = (specs) =>
    /glycyrrhiza/i.test(String(specs?.botanical_name || ''));

/**
 * "Slice A — Licorice Root Supplier | Bogot Master"
 * Falls back to a neutral suffix for the non-licorice items in the catalogue
 * (dried apricot, dried cherry), which must not be labelled licorice.
 */
export function productTitle(product, t) {
    const specs = product.activeSpecs || {};
    const suffix = isLicorice(specs)
        ? t('seo_suffix_licorice')
        : t('seo_suffix_generic');
    return `${product.title} — ${suffix}`;
}

/**
 * The description's opening sentence, naming the product as licorice root
 * once, with the EU spelling "liquorice" beside it in English (folder 22): the
 * European Pharmacopoeia, the EMA and EU law all write "liquorice root".
 * - A description that names licorice gets "(liquorice)" after its first
 *   "licorice": "Licorice (liquorice) root cut into granules."
 * - A licorice root product whose description does not ("Large diameter,
 *   sorted by size and quality") is led by `seo_meta_licorice_lead`:
 *   "Licorice (liquorice) root: large diameter, sorted by size and quality."
 * Russian text never contains "licorice", so only the lead applies there.
 */
function openingSentence(base, specs, t) {
    let out = base;
    if (isLicorice(specs) && !/licorice|liquorice|солодк/i.test(out)) {
        const lead = t('seo_meta_licorice_lead');
        // Lower-case the first letter unless the first word is an acronym.
        const rest = /^\p{Lu}\p{Ll}/u.test(out) ? out[0].toLowerCase() + out.slice(1) : out;
        out = out ? `${lead}: ${rest}` : lead;
    }
    if (!/liquorice/i.test(out)) {
        out = out.replace(/\blicorice\b/i, (word) => `${word} (liquorice)`);
    }
    // The specs follow as sentences, so the opening one must end like one.
    if (out && !/[.!?…]$/.test(out)) out += '.';
    return out;
}

/**
 * Builds the longest description that fits the ~155 character budget, adding
 * specs in order of how much a buyer cares about them, and stopping cleanly
 * rather than mid-word.
 */
export function productDescription(product, t, language) {
    const specs = product.activeSpecs || {};

    // The first sentence only: the slices and tablets add a second one on how
    // they are cut (folder 28), which would leave no room for the specs.
    const firstSentence = String(product.description || '').trim().split(/(?<=[.!?])\s+/)[0];
    const base = openingSentence(firstSentence, specs, t);
    const parts = [];

    const add = (labelKey, value) => {
        if (value == null || String(value).trim() === '') return;
        parts.push(`${t(labelKey)}: ${String(value).trim()}`);
    };

    // The indicative price comes first: it is what a buyer looks for in a
    // search result.
    const price = validPrice(product);
    if (price) add('price_label', `${priceText(price, t, language)} ${price.basis}`);

    // Ordered by buyer relevance. A size the description already states
    // (granules "3–4 mm") is not repeated.
    const cutSize = String(specs.cut_size ?? '').trim();
    if (!cutSize || !base.includes(cutSize)) add(cutSizeLabel(product), cutSize);
    add('spec_glycyrrhizin', specs.glycyrrhizin);
    if (!/glabridin|глабридин/i.test(base)) add('spec_glabridin', specs.glabridin);
    add('spec_moisture', specs.moisture);
    add('spec_packaging', specs.packaging);
    add('spec_moq', specs.moq);
    add('spec_origin', specs.origin);

    let out = base;
    for (const part of parts) {
        const next = out ? `${out} ${part}.` : `${part}.`;
        if (next.length > MAX_DESCRIPTION) break;
        out = next;
    }

    if (!out) out = product.title;

    if (out.length > MAX_DESCRIPTION) {
        out = out.slice(0, MAX_DESCRIPTION - 1).replace(/[\s,;.]+\S*$/, '') + '…';
    }
    return out;
}

/** Breadcrumb trail for a product page, in the active language. */
export function productBreadcrumb(product, t, localPath) {
    return [
        { name: t('home'), path: localPath('/') },
        { name: t('products'), path: localPath('/products') },
        { name: product.title, path: localPath(`/products/${product.slug}`) },
    ];
}
