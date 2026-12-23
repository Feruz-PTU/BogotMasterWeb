import { useLanguage } from '../context/LanguageContext';
import { validPrice, priceText } from '../utils/productPrice';
import { formatDate } from '../utils/dates';
import './PriceTag.css';

/**
 * A product's indicative price (set in Admin → Prices). On a card, a short
 * "FCA · indicative" sits under it, and a product without a price says "Price
 * on request". `detailed` is the product page's version: the full note and the
 * date the price was set, or nothing when there is no price.
 */
const PriceTag = ({ product, detailed = false }) => {
    const { t, language } = useLanguage();
    const price = validPrice(product);
    if (!price) {
        return detailed ? null : (
            <div className="price-tag"><span className="price-tag-ask">{t('price_on_request')}</span></div>
        );
    }
    if (!detailed) {
        return (
            <div className="price-tag">
                <strong className="price-tag-value">{priceText(price, t, language)}</strong>
                <span className="price-tag-note">{price.basis} · {t('price_indicative')}</span>
            </div>
        );
    }

    return (
        <div className="price-tag price-tag-detailed">
            <span className="price-tag-value">
                <strong>{priceText(price, t, language)}</strong>{' '}
                <span className="price-tag-basis">{price.basis}</span>
            </span>
            <span className="price-tag-note">
                {t('price_note')}
                {price.updated && ` ${t('price_updated')} ${formatDate(price.updated, language)}.`}
            </span>
        </div>
    );
};

export default PriceTag;
