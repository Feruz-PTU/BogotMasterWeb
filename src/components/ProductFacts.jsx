import { useLanguage } from '../context/LanguageContext';
import { productFacts } from '../utils/productFacts';
import './ProductFacts.css';

/**
 * The middle of a product card: the product's key figures as rows, and under
 * them its short card note (`card_note_<lang>`, set in the admin), such as
 * "Uneven colour or insect marks". A product without figures shows its
 * description instead.
 */
const ProductFacts = ({ product }) => {
    const { t, language } = useLanguage();
    const facts = productFacts(product, t);
    if (facts.length === 0) return <p>{product.description}</p>;
    const note = product[`card_note_${language}`];

    return (
        <>
            <dl className="card-facts">
                {facts.map(({ label, value }) => (
                    <div key={label}>
                        <dt>{t(label)}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
            {note && <span className="card-note">{note}</span>}
        </>
    );
};

export default ProductFacts;
