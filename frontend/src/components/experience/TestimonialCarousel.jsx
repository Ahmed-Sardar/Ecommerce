import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiStar } from 'react-icons/fi';
import { productImage } from '../landing/catalogUtils';
import { SplitReveal } from './KineticText';

const TestimonialCarousel = ({ reviews = [] }) => {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const reduced = useReducedMotion();
    const count = reviews.length;
    const timer = useRef(null);

    useEffect(() => {
        if (reduced || paused || count < 2) return undefined;
        timer.current = window.setInterval(() => {
            setIndex((current) => (current + 1) % count);
        }, 7000);
        return () => window.clearInterval(timer.current);
    }, [count, paused, reduced]);

    if (!count) return null;
    const review = reviews[index];
    const go = (direction) => setIndex((current) => (current + direction + count) % count);

    return (
        <section className="fx-reviews luxe-wrap" aria-labelledby="fx-reviews-title">
            <div className="fx-reviews-heading">
                <div>
                    <p className="luxe-eyebrow">IN YOUR WORDS</p>
                    <SplitReveal
                        as="h2"
                        lines={['Good finds.', 'Real stories.']}
                        serifLines={[1]}
                        className="fx-reviews-title"
                        mode="words"
                    />
                </div>
                <div className="fx-reviews-controls">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous review"><FiArrowLeft /></button>
                    <button type="button" onClick={() => go(1)} aria-label="Next review"><FiArrowRight /></button>
                </div>
            </div>

            <div
                className="fx-review-stage"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <AnimatePresence mode="wait" initial={false}>
                    <Motion.figure
                        key={review._id || `${review.product?._id}-${index}`}
                        initial={reduced ? false : { opacity: 0, x: 42 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, x: -32 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        aria-live="polite"
                    >
                        <div className="fx-review-index" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')} <span>/ {String(count).padStart(2, '0')}</span>
                        </div>
                        <div className="fx-review-stars" aria-label={`${review.rating} out of 5 stars`}>
                            {Array.from({ length: review.rating }, (_, star) => <FiStar key={star} />)}
                        </div>
                        <blockquote>“{review.comment}”</blockquote>
                        <figcaption>
                            <div>
                                <strong>{review.name}</strong>
                                <span>Verified product rating</span>
                            </div>
                            {review.product && (
                                <Link to={`/product/${review.product._id}`} className="fx-review-product">
                                    <img
                                        src={productImage(review.product.image, 200)}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        onError={(event) => { event.currentTarget.style.display = 'none'; }}
                                    />
                                    <span>
                                        {review.product.name}
                                        <FiArrowUpRight aria-hidden="true" />
                                    </span>
                                </Link>
                            )}
                        </figcaption>
                    </Motion.figure>
                </AnimatePresence>
            </div>

            <div className="fx-review-dots" role="tablist" aria-label="Choose a review">
                {reviews.map((item, dotIndex) => (
                    <button
                        key={item._id || dotIndex}
                        type="button"
                        role="tab"
                        aria-selected={dotIndex === index}
                        aria-label={`Review ${dotIndex + 1}`}
                        className={dotIndex === index ? 'is-active' : ''}
                        onClick={() => setIndex(dotIndex)}
                    />
                ))}
            </div>
        </section>
    );
};

export default TestimonialCarousel;
