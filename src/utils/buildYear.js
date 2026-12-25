import BUILD_CONTENT from '../data/build-content.json';

const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

/**
 * The year the site was built in, Uzbekistan time.
 *
 * Read from the content snapshot, not from the clock: the prerendered page and
 * the browser must print the same year, or hydration fails for every visitor
 * from 1 January until the next build. A rebuild moves it on.
 */
export const BUILD_YEAR = new Date(
    Date.parse(BUILD_CONTENT.generatedAt) + TASHKENT_OFFSET_MS
).getUTCFullYear();
