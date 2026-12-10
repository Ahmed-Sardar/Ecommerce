import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FiArrowDown, FiArrowUpRight, FiStar } from 'react-icons/fi';
import { MagneticLink } from '../landing/MotionPrimitives';
import { money, productImage } from '../landing/catalogUtils';
import PhotoTrail from '../experience/PhotoTrail';
import CursorParticles from '../experience/CursorParticles';
import { heroImage, heroFloat, campaignImages } from '../../lib/sceneAssets';

const EASE = [0.22, 1, 0.36, 1];

/** SCENE 01 — DISCOVER. Coral campaign world, photo trail, pointer parallax. */
const CinematicHero = ({ product }) => {
    const ref = useRef(null);
    const reduced = useReducedMotion();
    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);
    const x = useSpring(pointerX, { stiffness: 55, damping: 18 });
    const y = useSpring(pointerY, { stiffness: 55, damping: 18 });
    const frameX = useTransform(x, [-1, 1], [16, -16]);
    const frameY = useTransform(y, [-1, 1], [12, -12]);
    const floatX = useTransform(x, [-1, 1], [-26, 26]);
    const floatY = useTransform(y, [-1, 1], [-18, 18]);
    const cardX = useTransform(x, [-1, 1], [10, -10]);

    const onPointerMove = (event) => {
        if (reduced || event.pointerType !== 'mouse' || !ref.current) return;
        const bounds = ref.current.getBoundingClientRect();
        pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
        pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
    };

    const trail = [...new Set([heroImage, heroFloat, ...campaignImages.slice(2, 7)])].slice(0, 7);

    return (
        <section
            className="scene scene-hero"
            id="discover"
            ref={ref}
            onPointerMove={onPointerMove}
            aria-labelledby="scene-hero-title"
        >
            <div className="hero-atmosphere" aria-hidden="true">
                <span className="hero-orb" />
                <span className="hero-rule" />
            </div>
            <PhotoTrail images={trail} className="hero-trail" maxImages={7} distance={62} />
            <CursorParticles className="hero-dust" tone="coral" />

            <div className="hero-grid">
                <div className="hero-copy">
                    <Motion.p
                        className="scene-eyebrow"
                        initial={reduced ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: EASE }}
                    >
                        <span className="luxe-dot" /> LUXESTORE / SCENE 01 — DISCOVER
                    </Motion.p>

                    <Motion.h1
                        id="scene-hero-title"
                        aria-label="Colour outside the lines."
                        initial={reduced ? false : 'hidden'}
                        animate="show"
                        variants={{ show: { transition: { staggerChildren: 0.11, delayChildren: 0.08 } } }}
                    >
                        {['Colour', 'outside', 'the lines.'].map((line, index) => (
                            <span className={`hero-line ${index === 1 ? 'is-serif' : ''}`} key={line}>
                                <Motion.span
                                    aria-hidden="true"
                                    variants={{ hidden: { y: '112%', rotate: 2 }, show: { y: '0%', rotate: 0 } }}
                                    transition={{ duration: 1, ease: EASE }}
                                >
                                    {line}
                                </Motion.span>
                            </span>
                        ))}
                    </Motion.h1>

                    <Motion.div
                        className="hero-lower"
                        initial={reduced ? false : { opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8, ease: EASE }}
                    >
                        <p className="scene-lede">
                            A seasonal edit of objects, sound and style — photographed in
                            tangerine, coral and cream, made for the everyday.
                        </p>
                        <div className="hero-actions">
                            <MagneticLink to="/page/1">Shop the collection</MagneticLink>
                            <a className="scene-text-link" href="#break">
                                Enter the glass world <FiArrowDown aria-hidden="true" />
                            </a>
                        </div>
                    </Motion.div>

                    <div className="hero-meta">
                        <span>01 / 10 — DISCOVER</span>
                        <span className="hero-meta-swatches" aria-label="Campaign palette">
                            <i style={{ background: '#F16D75' }} />
                            <i style={{ background: '#F28C45' }} />
                            <i style={{ background: '#F6D96B' }} />
                            <i style={{ background: '#20211D' }} />
                        </span>
                    </div>
                </div>

                <div className="hero-stage">
                    <Motion.figure className="hero-frame" style={reduced ? undefined : { x: frameX, y: frameY }}>
                        <img src={heroImage} alt="The new season campaign, photographed in colour" fetchPriority="high" decoding="async" />
                        <figcaption>
                            <span>THE SEASON EDIT</span>
                            <span>CAMPAIGN / 2026</span>
                        </figcaption>
                    </Motion.figure>

                    <Motion.figure className="hero-float" style={reduced ? undefined : { x: floatX, y: floatY }}>
                        <img src={heroFloat} alt="A second look from the campaign" loading="lazy" decoding="async" />
                        <figcaption>SECOND LOOK</figcaption>
                    </Motion.figure>

                    {product && (
                        <Motion.div className="hero-card" style={reduced ? undefined : { x: cardX }}>
                            <img src={productImage(product.image, 200)} alt="" loading="eager" decoding="async" />
                            <div>
                                <span className="hero-card-label">IN THE SPOTLIGHT</span>
                                <strong>{product.name}</strong>
                                <span className="hero-card-price">
                                    {money(product.price)}
                                    {product.numReviews > 0 && (
                                        <span className="hero-card-rating"><FiStar aria-hidden="true" /> {product.rating.toFixed(1)}</span>
                                    )}
                                </span>
                            </div>
                            <Link to={`/product/${product._id}`} className="hero-card-arrow" aria-label={`View ${product.name}`}>
                                <FiArrowUpRight />
                            </Link>
                        </Motion.div>
                    )}

                    <span className="hero-hint">MOVE TO LEAVE A PHOTO TRAIL</span>
                </div>
            </div>

            <a className="scene-scroll-cue" href="#break">
                <span className="scene-scroll-line" aria-hidden="true" />
                SCROLL TO BREAK THE ORDINARY
            </a>
        </section>
    );
};

export default CinematicHero;
