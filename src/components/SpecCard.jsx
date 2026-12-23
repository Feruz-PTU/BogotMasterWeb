import { useId, useState } from 'react';
import './SpecCard.css';

/**
 * One card of a product page's specifications. With `fold`, a phone shows only
 * the title until it is tapped; wider screens always show the whole card. The
 * content is in the HTML either way.
 */
const SpecCard = ({ title, fold = false, className = '', children }) => {
    const id = useId();
    const [open, setOpen] = useState(false);

    return (
        <div className={`pd-spec-card ${fold ? 'pd-fold' : ''} ${open ? 'is-open' : ''} ${className}`.replace(/\s+/g, ' ').trim()}>
            <h3 className="pd-spec-card-title">{title}</h3>
            {/* Lies over the title row, or over the whole closed card. */}
            {fold && (
                <button
                    type="button"
                    className="pd-fold-btn"
                    aria-label={title}
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setOpen(!open)}
                />
            )}
            <div id={id} className="pd-spec-card-body">{children}</div>
        </div>
    );
};

export default SpecCard;
