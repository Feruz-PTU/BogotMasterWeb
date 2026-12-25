import './Stats.css';
import { useLanguage } from '../context/LanguageContext';
import { yearsInBusiness } from '../seo/schema';
import { BUILD_YEAR } from '../utils/buildYear';

const Stats = () => {
    const { t } = useLanguage();

    const statsData = [
        // Calculated from the 2014 founding year stated in the About copy.
        // This was hardcoded "10+", which had quietly become wrong — the
        // company has been trading for longer than the site claimed.
        { value: `${yearsInBusiness(BUILD_YEAR)}+`, key: 'stat_years' },
        { value: '500+', key: 'stat_tons' },
        { value: '20+', key: 'stat_experts' },
        { value: '10+', key: 'stat_clients' },
    ];

    return (
        <section className="stats-section reveal">
            <div className="stats-container">
                {statsData.map((stat) => (
                    <div key={stat.key} className="stat-item reveal">
                        <div className="stat-value">{stat.value}</div>
                        <div className="stat-label">{t(stat.key)}</div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Stats;
