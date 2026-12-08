import { useId } from 'react';

/**
 * Real RGB channel separation: two channel-isolated copies sit over the base
 * photograph and drift apart on hover/focus. Used only on selected imagery.
 */
const RgbSplitImage = ({ src, alt = '', className = '', loading = 'lazy' }) => {
    const uid = useId().replace(/:/g, '');
    return (
        <div className={`fx-rgb ${className}`}>
            <svg className="fx-rgb-defs" aria-hidden="true" focusable="false" width="0" height="0">
                <filter id={`${uid}-r`} colorInterpolationFilters="sRGB">
                    <feColorMatrix
                        type="matrix"
                        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    />
                </filter>
                <filter id={`${uid}-b`} colorInterpolationFilters="sRGB">
                    <feColorMatrix
                        type="matrix"
                        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                    />
                </filter>
            </svg>
            <img className="fx-rgb-img" src={src} alt={alt} loading={loading} decoding="async" />
            <img
                className="fx-rgb-layer is-red"
                src={src}
                alt=""
                aria-hidden="true"
                loading={loading}
                decoding="async"
                style={{ filter: `url(#${uid}-r)` }}
            />
            <img
                className="fx-rgb-layer is-blue"
                src={src}
                alt=""
                aria-hidden="true"
                loading={loading}
                decoding="async"
                style={{ filter: `url(#${uid}-b)` }}
            />
        </div>
    );
};

export default RgbSplitImage;
