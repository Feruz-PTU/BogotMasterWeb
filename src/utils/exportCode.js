/**
 * The 10-digit code a licorice root product has in Uzbekistan's own list, which
 * is what the Uzbek export declaration shows. The list splits the root by how it
 * was processed (guide chapter /buyers-guide/import-and-hs-codes#national-lines):
 *   860 1 peeled, 860 3 sliced up to 5 mm thick, 860 5 crushed or ground,
 *   860 8 other (sticks, and cut pieces that keep the whole cross-section).
 * Only 860 8 carries the export permit fee (#export-fee), hence `fee`.
 *
 * Returns null when the product's form does not settle the code: custom orders,
 * and peeled granules, which are both peeled and crushed.
 */
import { groupOf } from './productGroups';

const PEELED = '1211 90 860 1';
const SLICED = '1211 90 860 3';
const CRUSHED = '1211 90 860 5';
const OTHER = '1211 90 860 8';

const BY_GROUP = {
    slices: SLICED,
    tablets: SLICED,
    granules: CRUSHED,
    sticks: OTHER,
    industrial: OTHER,
};

export const exportCode = (product) => {
    const group = groupOf(product);
    const peeled = /peeled/i.test(`${product?.slug || ''} ${product?.title_en || ''}`);
    if (peeled && group !== 'sticks') return null;
    const code = peeled ? PEELED : BY_GROUP[group];
    return code ? { code, fee: code === OTHER } : null;
};
