import './SupplierPapers.css';
import { useLanguage } from '../context/LanguageContext';
import { track, EVENTS } from '../analytics';
import LocalLink from './LocalLink';

/**
 * The papers a buyer can ask for, and who signs (folder 41.2 and 43.2), under
 * the company documents on the About page. Never a paper that names a client.
 */
const GROUPS = [
    { id: 'load', items: ['papers_load_1', 'papers_load_2', 'papers_load_3', 'papers_load_4'] },
    { id: 'request', items: ['papers_request_1', 'papers_request_2', 'papers_request_3', 'papers_request_4'] },
    { id: 'contract', items: ['papers_contract_1'] },
];

const SupplierPapers = () => {
    const { t, language } = useLanguage();
    const sampleFile = `/specs/bogot-master-sample-coa-${language === 'ru' ? 'ru' : 'en'}.pdf`;

    return (
        <section className="supplier-papers">
            <div className="supplier-papers-card">
                <h2>{t('papers_title')}</h2>
                <p className="supplier-papers-intro">{t('papers_intro')}</p>
                <div className="supplier-papers-grid">
                    {GROUPS.map((group) => (
                        <div key={group.id}>
                            <h3>{t(`papers_group_${group.id}`)}</h3>
                            <ul>
                                {group.items.map((key) => (
                                    <li key={key}>{t(key)}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <p className="supplier-papers-links">
                    <a
                        href={sampleFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track(EVENTS.COA_DOWNLOAD)}
                    >
                        {t('papers_sample_coa')}
                        <span className="sr-only"> {t('a11y_new_tab')}</span>
                    </a>
                    <LocalLink to="/buyers-guide/shipping-documents">{t('papers_docs_link')} →</LocalLink>
                </p>
                <p className="supplier-papers-signer">{t('papers_signer')}</p>
            </div>
        </section>
    );
};

export default SupplierPapers;
