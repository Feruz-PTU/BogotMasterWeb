import { useLanguage } from '../context/LanguageContext';
import { validPrice, priceText } from '../utils/productPrice';
import { formatDate } from '../utils/dates';
import './PriceTag.css';

/**
 * A product's indicative price (set in Admin → Prices). Renders nothing when
 * the product has none. `detailed` is the product page's version, with the
 * note that the price is not an offer and the date it was set.
 */
const PriceTag = ({ product, detailed = false }) => {
    const { t, language } = useLanguage();
    const price = validPrice(product);
    if (!price) return null;

    return (
        <div className={`price-tag${detailed ? ' price-tag-detailed' : ''}`}>
            <span className="price-tag-label">{t('price_label')}</span>
            <span className="price-tag-value">
                <strong>{priceText(price, t, language)}</strong>{' '}
                <span className="price-tag-basis">{price.basis}</span>
            </span>
            {detailed && (
                <span className="price-tag-note">
                    {t('price_note')}
                    {price.updated && ` ${t('price_updated')} ${formatDate(price.updated, language)}.`}
                </span>
            )}
        </div>
    );
};

export default PriceTag;
