import { useId } from 'react';

/** SVG-filter gooey blobs. Purely decorative, no pointer interaction. */
const GooeyBlobs = ({ className = '', tone = 'light' }) => {
    const uid = useId().replace(/:/g, '');
    const filterId = `goo-${uid}`;

    return (
        <div className={`fx-goo ${tone === 'dark' ? 'is-dark' : ''} ${className}`} aria-hidden="true">
            <svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <filter id={filterId}>
                        <feGaussianBlur in="SourceGraphic" stdDeviation="26" result="blur" />
                        <feColorMatrix
                            in="blur"
                            mode="matrix"
                            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
                            result="goo"
                        />
                        <feBlend in="SourceGraphic" in2="goo" />
                    </filter>
                    <radialGradient id={`${filterId}-fill`} cx="50%" cy="42%" r="60%">
                        <stop offset="0%" stopColor="#d8cfae" />
                        <stop offset="100%" stopColor="#a9ae8c" />
                    </radialGradient>
                </defs>
                <g filter={`url(#${filterId})`} fill={`url(#${filterId}-fill)`} opacity="0.5">
                    <circle className="fx-goo-a" cx="190" cy="220" r="96" />
                    <circle className="fx-goo-b" cx="320" cy="300" r="118" />
                    <circle className="fx-goo-c" cx="260" cy="420" r="74" />
                    <circle className="fx-goo-d" cx="410" cy="200" r="62" />
                </g>
            </svg>
        </div>
    );
};

export default GooeyBlobs;
