import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiStar } from 'react-icons/fi';
import RippleImage from '../experience/RippleImage';
import RgbSplitImage from '../experience/RgbSplitImage';
import PhotoTrail from '../experience/PhotoTrail';
import ProductDepth from '../experience/ProductDepth';
import CursorParticles from '../experience/CursorParticles';
import GooeyBlobs from '../experience/GooeyBlobs';
import FabricEnvironment from '../experience/FabricEnvironment';
import { money, productImage } from './catalogUtils';
import { nextChapter } from './collectionThemes';

const SpotlightCard = ({ product }) => (
    <Link className="chapter-product" to={`/product/${product._id}`}>
        <img src={productImage(product.image, 220)} alt="" loading="lazy" decoding="async" />
        <div>
            <span className="chapter-product-label">IN THIS CHAPTER</span>
            <strong>{product.name}</strong>
            <span className="chapter-product-price">
                {money(product.price)}
                {product.numReviews > 0 && (
                    <span><FiStar aria-hidden="true" /> {product.rating.toFixed(1)}</span>
                )}
            </span>
        </div>
        <FiArrowUpRight aria-hidden="true" />
    </Link>
);

const ChapterStage = ({ theme, products, spotlight }) => {
    const cards = products.slice(0, 3).map((product) => ({
        key: product._id,
        src: productImage(product.image, 720),
        name: product.name,
    }));
    const trail = products.slice(0, 6).map((product) => productImage(product.image, 420));
    const fallbackCards = cards.length
        ? cards
        : [{ key: 'chapter-image', src: theme.image, name: theme.label }];

    switch (theme.effect) {
        case 'fabric':
            return <FabricEnvironment className="chapter-fabric" />;

        case 'pour':
            return (
                <>
                    <span className="chapter-pour-blob" aria-hidden="true" />
                    <RippleImage
                        className="chapter-photo chapter-pour-photo"
                        src={theme.image}
                        alt={theme.alt}
                        mode="water"
                        strength={1.15}
                        reveal
                        priority
                        loading="eager"
                    />
                    <span className="chapter-pour-rim" aria-hidden="true" />
                </>
            );

        case 'prism':
            return (
                <>
                    <span className="chapter-prism-light" aria-hidden="true" />
                    <RgbSplitImage className="chapter-rgb" src={theme.image} alt={theme.alt} loading="eager" />
                    <span className="chapter-prism-mark" aria-hidden="true">R / G / B</span>
                </>
            );

        case 'type':
            return (
                <div className="chapter-type-stack">
                    <PhotoTrail images={trail} className="chapter-trail" maxImages={6} distance={48} />
                    {fallbackCards.map((card, index) => (
                        <figure className={`chapter-type-shot shot-${index + 1}`} key={card.key}>
                            <img src={card.src} alt={index === 0 ? theme.alt : ''} loading="lazy" decoding="async" />
                        </figure>
                    ))}
                    <span className="chapter-type-rule" aria-hidden="true" />
                </div>
            );

        case 'orbit':
            return (
                <div className="chapter-orbit">
                    <span className="chapter-orbit-ring ring-a" aria-hidden="true" />
                    <span className="chapter-orbit-ring ring-b" aria-hidden="true" />
                    <ProductDepth
                        className="chapter-depth"
                        src={spotlight ? productImage(spotlight.image, 1200) : theme.image}
                        alt={spotlight ? spotlight.name : theme.alt}
                    />
                    <span className="chapter-orbit-label" aria-hidden="true">0.00° · ORBIT</span>
                </div>
            );

        case 'drift':
            return (
                <div className="chapter-drift">
                    <img className="chapter-drift-photo" src={theme.image} alt={theme.alt} loading="lazy" decoding="async" />
                    <span className="chapter-drift-veil" aria-hidden="true" />
                    <CursorParticles className="chapter-dust" tone="aqua" max={60} />
                    <span className="chapter-drift-chip chip-a" aria-hidden="true">TRAIL 06</span>
                    <span className="chapter-drift-chip chip-b" aria-hidden="true">MINT / INK</span>
                </div>
            );

        case 'bloom':
            return (
                <div className="chapter-bloom">
                    <span className="chapter-bloom-glow" aria-hidden="true" />
                    <GooeyBlobs className="chapter-goo" />
                    {fallbackCards.map((card, index) => (
                        <figure className={`chapter-bloom-card card-${index + 1}`} key={card.key}>
                            <img src={card.src} alt={index === 0 ? card.name : ''} loading="lazy" decoding="async" />
                            <figcaption>{card.name}</figcaption>
                        </figure>
                    ))}
                </div>
            );

        default:
            return null;
    }
};

/**
 * One hero per chapter. Copy, stage, effect and entrance motion all come from
 * the chapter theme, so page 1 never looks or moves like page 4.
 */
const CollectionHero = ({ theme, products = [], spotlight, greeting }) => {
    const beats = theme.story || [];

    return (
        <section
            className={`chapter-hero layout-${theme.layout} theme-${theme.id}`}
            aria-labelledby={`chapter-title-${theme.id}`}
        >
            <div className="chapter-atmosphere" aria-hidden="true">
                <span className="chapter-orb" />
                <span className="chapter-grid-lines" />
                {theme.effect === 'drift' && <span className="chapter-dots" />}
                {theme.effect === 'bloom' && <span className="chapter-serif-mark">S</span>}
            </div>

            {theme.effect === 'type' && (
                <div className="chapter-marquee" aria-hidden="true">
                    <div className="chapter-marquee-track">
                        {[0, 1].map((copy) => (
                            <span key={copy}>
                                NEW EDITION <i>✳</i> NOTES FROM THE STUDIO <i>✳</i> SET IN TYPE <i>✳</i> ISSUE 04 <i>✳</i>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            <div className="chapter-copy">
                {greeting && <p className="chapter-greeting">WELCOME BACK, {greeting.toUpperCase()} — YOUR EDIT IS READY</p>}
                <p className="chapter-kicker">
                    <span className="chapter-dot" />
                    {theme.kicker}
                </p>

                <h1 className="chapter-title" id={`chapter-title-${theme.id}`} aria-label={theme.title.join(' ')}>
                    {theme.title.map((line, index) => (
                        <span className={`chapter-line ${index === theme.serif ? 'is-serif' : ''}`} key={line}>
                            <span style={{ '--i': index }}>{line}</span>
                        </span>
                    ))}
                </h1>

                <p className="chapter-intro">{theme.intro}</p>

                <ol className="chapter-story">
                    {beats.map((beat, index) => (
                        <li key={beat.title} style={{ '--i': index }}>
                            <span className="chapter-beat-no">{String(index + 1).padStart(2, '0')}</span>
                            <div>
                                <strong>{beat.title}</strong>
                                <p>{beat.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="chapter-actions">
                    <a className="chapter-button" href="#collection-grid">
                        {theme.cta}
                        <FiArrowRight aria-hidden="true" />
                    </a>
                    <Link className="chapter-next" to={`/page/${nextChapter(theme.number)}`}>
                        Next chapter <FiArrowUpRight aria-hidden="true" />
                    </Link>
                </div>

                <div className="chapter-meta">
                    <span className="chapter-count">{String(theme.number).padStart(2, '0')} / 07</span>
                    {theme.meta.map((item) => <span key={item}>{item}</span>)}
                </div>
            </div>

            <div className="chapter-stage">
                <ChapterStage theme={theme} products={products} spotlight={spotlight} />
                {theme.showProduct && spotlight && <SpotlightCard product={spotlight} />}
                <span className="chapter-stage-tag">{theme.stageTag}</span>
            </div>
        </section>
    );
};

export default CollectionHero;
