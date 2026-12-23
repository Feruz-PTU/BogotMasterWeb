/**
 * Admin → Prices: every product's indicative price on one page.
 *
 * The price is stored in the product itself (utils/productPrice.js). Saving
 * reads the products again first and changes only `price`, so it cannot undo
 * an edit made elsewhere since this page was opened. The save starts the usual
 * rebuild (services/adminData.js).
 */
import { useState } from 'react';
import { fetchProducts, saveProducts } from '../../services/adminData';
import { FALLBACK_STRINGS } from '../../i18n/fallback-strings';
import { groupProducts } from '../../utils/productGroups';
import { readPrice, samePrice, datedPrice, priceDraft, priceText } from '../../utils/productPrice';
import { localToday } from '../../utils/dates';
import PriceFields from './PriceFields';
import './PricesAdmin.css';

const en = (key) => FALLBACK_STRINGS.en[key] || key;

const PricesAdmin = ({ products, onSaved, showToast }) => {
    // Only the rows that were touched: slug → what is typed there now.
    const [drafts, setDrafts] = useState({});
    const [search, setSearch] = useState('');
    const [saving, setSaving] = useState(false);

    const changed = products.filter((p) => drafts[p.slug] && !samePrice(drafts[p.slug], p.price));
    const withErrors = changed.filter((p) => readPrice(drafts[p.slug]).error);
    const priced = products.filter((p) => p.price).length;

    const q = search.trim().toLowerCase();
    const groups = groupProducts(
        products.filter((p) => !q || [p.title_en, p.title_ru, p.slug].some((s) => s?.toLowerCase().includes(q)))
    );

    const save = async () => {
        setSaving(true);
        try {
            const today = localToday();
            const fresh = await fetchProducts();
            const slugs = new Set(changed.map((p) => p.slug));
            const next = fresh.map((p) =>
                slugs.has(p.slug)
                    ? { ...p, price: datedPrice(readPrice(drafts[p.slug]).price, p.price, today) || undefined }
                    : p
            );
            const rows = next.filter((p) => slugs.has(p.slug));
            if (rows.length) await saveProducts(rows);
            onSaved(next);
            setDrafts({});
            showToast(`${rows.length} price${rows.length === 1 ? '' : 's'} saved. The site updates in a few minutes.`);
        } catch (err) {
            console.error('[save prices]', err);
            showToast(`Error saving prices: ${err?.message || err}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-section">
            <div className="admin-section-header">
                <div>
                    <h2>Prices <span className="admin-count">({priced} of {products.length} set)</span></h2>
                    <p className="admin-section-sublabel">
                        Indicative prices, public on the site and in search results. Fill in only
                        &ldquo;From&rdquo; for a single price. Leave both empty to show no price.
                    </p>
                </div>
                <div className="admin-save-group">
                    {changed.length > 0 && <span className="admin-unsaved-pill">● {changed.length} unsaved</span>}
                    <button
                        className="admin-btn-primary"
                        onClick={save}
                        disabled={saving || changed.length === 0 || withErrors.length > 0}
                    >
                        {saving ? 'Saving…' : 'Save prices'}
                    </button>
                </div>
            </div>

            <div className="admin-list-controls">
                <div className="admin-search">
                    <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                    <input
                        type="text"
                        placeholder="Search products by name or slug..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {groups.length === 0 && <div className="admin-empty-state">No products found.</div>}
            {groups.map((g) => (
                <section key={g.id} className="prices-group">
                    <h3>{en(`products_group_${g.id}`)}</h3>
                    {g.products.map((p) => {
                        const draft = drafts[p.slug] || p.price;
                        const { price, error } = readPrice(draft);
                        const isChanged = changed.includes(p);
                        const name = p.title_en || p.title_ru || p.slug;
                        return (
                            <div key={p.slug} className={`prices-row${isChanged ? ' is-changed' : ''}`}>
                                <img src={p.image} alt="" loading="lazy" />
                                <div className="prices-name">
                                    <strong>{name}</strong>
                                    <span>{p.slug}{p.hidden ? ' · hidden from the site' : ''}</span>
                                </div>
                                <PriceFields
                                    name={name}
                                    value={draft}
                                    onChange={(d) => setDrafts((prev) => ({ ...prev, [p.slug]: d }))}
                                />
                                <div className="prices-preview">
                                    {error
                                        ? <span className="price-error" role="alert">{error}</span>
                                        : price
                                            ? <span>{priceText(price, en, 'en')} {price.basis}</span>
                                            : <span className="prices-none">No price shown</span>}
                                    {isChanged
                                        ? (
                                            <button type="button" onClick={() => setDrafts((prev) => ({ ...prev, [p.slug]: priceDraft(p.price) }))}>
                                                Undo
                                            </button>
                                        )
                                        : p.price?.updated && <small>set {p.price.updated}</small>}
                                </div>
                            </div>
                        );
                    })}
                </section>
            ))}
        </div>
    );
};

export default PricesAdmin;
