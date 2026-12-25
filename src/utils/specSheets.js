/**
 * The one-page specification sheets (PDF) in public/specs/, one per product
 * family. Each covers several products. A page links to a sheet only in the
 * languages the sheet exists in.
 *
 * The figures in a PDF do not follow the admin: after a change to a product's
 * specification, make the sheet again and replace the file.
 */
const SHEETS = [
    { file: 'slices', langs: ['en'], slugs: ['slice-a', 'slice-b', 'slice-c', 'slice-c1', 'slice-f'] },
    { file: 'tablets', langs: ['en'], slugs: ['tablet-1.2-1.6', 'tablets-l'] },
    { file: 'crushed-and-granules', langs: ['en'], slugs: ['crushed', 'peeled-granules'] },
    { file: 'sticks-and-fingers', langs: ['en'], slugs: ['selected-sticks', 'peeled-sticks', 'standard-sticks', 'fingers', 'fingers-peeled-mix'] },
    { file: 'powder-and-fibre', langs: ['en'], slugs: ['powder', 'chips'] },
    { file: 'industrial-and-extraction-grade', langs: ['en'], slugs: ['industrial-grade', 'extraction-grade'] },
    { file: 'glabridin-root', langs: ['en'], slugs: ['glabridin-root'] },
];

/** The address of the product's sheet in this language, or null. */
export function specSheet(slug, language) {
    const sheet = SHEETS.find((s) => s.slugs.includes(slug));
    return sheet?.langs.includes(language) ? `/specs/bogot-master-licorice-${sheet.file}-${language}.pdf` : null;
}
