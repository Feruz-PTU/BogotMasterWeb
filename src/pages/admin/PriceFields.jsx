import { priceDraft, PRICE_CURRENCIES, PRICE_UNITS, PRICE_BASES } from '../../utils/productPrice';

const UNIT_LABELS = { kg: 'per kg', t: 'per MT' };

/**
 * The four inputs of one indicative price, used by the Prices page and the
 * product form. `value` is a stored price or a half-typed one; `onChange` gets
 * the whole draft. `name` says whose price it is, for screen readers.
 */
const PriceFields = ({ value, onChange, name }) => {
    const draft = priceDraft(value);
    const set = (key) => (e) => onChange({ ...draft, [key]: e.target.value });

    return (
        <div className="price-fields">
            <input
                inputMode="decimal"
                value={draft.value}
                onChange={set('value')}
                placeholder="Price"
                aria-label={`${name}: price`}
            />
            <select value={draft.currency} onChange={set('currency')} aria-label={`${name}: currency`}>
                {PRICE_CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={draft.unit} onChange={set('unit')} aria-label={`${name}: unit`}>
                {PRICE_UNITS.map((u) => <option key={u} value={u}>{UNIT_LABELS[u]}</option>)}
            </select>
            <select value={draft.basis} onChange={set('basis')} aria-label={`${name}: Incoterm`}>
                {PRICE_BASES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
        </div>
    );
};

export default PriceFields;
