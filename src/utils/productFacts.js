/**
 * The facts a product card shows as rows, from the product's specs in the
 * active language. Three at most, chosen by the catalogue group, so every card
 * of a group has the same rows in the same place.
 */
import { groupOf } from './productGroups.js';
import { GRADE_FORMS, parseGrade } from './productGrades.js';

/** The label of `cut_size`: on a slice or tablet that figure is its thickness. */
export const cutSizeLabel = (product) =>
    GRADE_FORMS.includes(groupOf(product)) ? 'spec_thickness' : 'spec_cut_size';

// Short enough for half a phone screen: "about 16–20 mm" → "≈ 16–20 mm",
// "10 mm and over" → "from 10 mm".
const shorten = (text) => text
    .replace(/^(about|около)\s+/i, '≈ ')
    .replace(/^(.+?)\s+and over$/i, 'from $1')
    .replace(/^(.+?)\s+и более$/i, 'от $1');

/**
 * [{ label, value }] with `label` a string key, or [] for a product without
 * such figures (custom orders, the partner's extract): its card keeps the
 * description.
 */
export function productFacts(product, t) {
    const specs = product?.activeSpecs || {};
    const group = groupOf(product);
    const clean = (value) => {
        const text = String(value ?? '').trim();
        return text === '-' ? '' : text;
    };
    const size = clean(specs.cut_size);
    const grade = parseGrade(specs.diameter_grade);
    const diameter = !grade ? '' : grade.code === 'Mix' ? t('card_mixed') : shorten(grade.range || grade.code);
    const acid = ['spec_glycyrrhizin', clean(specs.glycyrrhizin)];
    const ash = ['spec_ash', clean(specs.ash)];

    const rows = {
        slices: [['card_diameter', diameter], ['spec_thickness', size], acid],
        tablets: [['card_diameter', diameter], ['spec_thickness', size], acid],
        sticks: [['card_length', size], ['card_diameter', diameter], acid],
        industrial: [['card_size', size], ['card_diameter', diameter], acid],
        granules: [['card_size', size], acid, ['spec_glabridin', clean(specs.glabridin)], ash],
    }[group] || [];

    return rows.filter(([, value]) => value).map(([label, value]) => ({ label, value }));
}
