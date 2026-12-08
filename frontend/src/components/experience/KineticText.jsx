import { useEffect, useRef } from 'react';
import { motion as Motion, useInView, useReducedMotion } from 'framer-motion';
import { gsap } from '../../lib/gsap';

const EASE = [0.22, 1, 0.36, 1];

/** Clipped editorial heading reveal, keeps arbitrary markup (including <em>). */
export const MaskReveal = ({ children, className = '', delay = 0, as = 'div' }) => {
    const reduced = useReducedMotion();
    const ref = useRef(null);
    // Observe the unclipped container: the masked child sits outside its own
    // overflow box, so observing it directly would never report an intersection.
    const inView = useInView(ref, { once: true, amount: 0.12 });
    const Tag = as;
    if (reduced) return <Tag className={className}>{children}</Tag>;

    // Transform-driven mask (clip-path percentages are not reliably animatable).
    if (as === 'h1' || as === 'h2' || as === 'h3') {
        return (
            <Tag ref={ref} className={`fx-mask-heading ${className}`}>
                <Motion.span
                    className="fx-mask-heading-inner"
                    initial={{ y: '110%' }}
                    animate={inView ? { y: '0%' } : { y: '110%' }}
                    transition={{ duration: 1.05, delay, ease: EASE }}
                >
                    {children}
                </Motion.span>
            </Tag>
        );
    }

    return (
        <div ref={ref} className={`fx-mask-block ${className}`}>
            <Motion.div
                className="fx-mask-block-inner"
                initial={{ y: '104%' }}
                animate={inView ? { y: '0%' } : { y: '104%' }}
                transition={{ duration: 1.05, delay, ease: EASE }}
            >
                {children}
            </Motion.div>
        </div>
    );
};

/** Word- or character-by-character reveal with per-line masks. */
export const SplitReveal = ({
    lines = [],
    className = '',
    mode = 'words',
    serifLines = [],
    delay = 0,
    as = 'h2',
}) => {
    const reduced = useReducedMotion();
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.15 });
    const Tag = as;
    let counter = 0;

    if (reduced) {
        return (
            <Tag className={className}>
                {lines.map((line, index) => (
                    <span className={`fx-split-line ${serifLines.includes(index) ? 'is-serif' : ''}`} key={line}>
                        {line}
                    </span>
                ))}
            </Tag>
        );
    }

    return (
        <Tag ref={ref} className={className} aria-label={lines.join(' ')}>
            {lines.map((line, lineIndex) => (
                <span
                    className={`fx-split-line ${serifLines.includes(lineIndex) ? 'is-serif' : ''}`}
                    key={line}
                    aria-hidden="true"
                >
                    {line.split(' ').map((word) => (
                        <span className="fx-split-word" key={`${lineIndex}-${word}`}>
                            <span className="fx-split-mask">
                                {mode === 'chars' ? (
                                    Array.from(word).map((char) => {
                                        counter += 1;
                                        return (
                                            <Motion.span
                                                className="fx-split-char"
                                                key={`${word}-${char}-${counter}`}
                                                initial={{ y: '115%', opacity: 0 }}
                                                animate={inView ? { y: '0%', opacity: 1 } : { y: '115%', opacity: 0 }}
                                                transition={{ duration: 0.8, delay: delay + counter * 0.016, ease: EASE }}
                                            >
                                                {char}
                                            </Motion.span>
                                        );
                                    })
                                ) : (
                                    <Motion.span
                                        className="fx-split-char"
                                        initial={{ y: '115%', rotate: 2, opacity: 0 }}
                                        animate={inView ? { y: '0%', rotate: 0, opacity: 1 } : { y: '115%', rotate: 2, opacity: 0 }}
                                        transition={{
                                            duration: 0.9,
                                            delay: delay + lineIndex * 0.06 + 0.02,
                                            ease: EASE,
                                        }}
                                    >
                                        {word}
                                    </Motion.span>
                                )}
                            </span>
                            <span className="fx-split-space"> </span>
                        </span>
                    ))}
                </span>
            ))}
        </Tag>
    );
};

/** GSAP text scramble for one or two promotional headings only. */
export const Scramble = ({ text, className = '', as = 'p', speed = 1.1 }) => {
    const outerRef = useRef(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const element = outerRef.current?.querySelector('.fx-scramble-text');
        if (!element || reduced) return undefined;
        const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#/+-*';
        let tween;
        let observer;

        const run = () => {
            const state = { progress: 0 };
            tween = gsap.to(state, {
                progress: 1,
                duration: speed,
                ease: 'power2.out',
                onUpdate: () => {
                    const revealed = Math.floor(state.progress * text.length);
                    element.textContent = Array.from(text)
                        .map((character, index) => {
                            if (character === ' ' || index < revealed) return character;
                            return glyphs[Math.floor(Math.random() * glyphs.length)];
                        })
                        .join('');
                },
                onComplete: () => { element.textContent = text; },
            });
        };

        observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            run();
        }, { threshold: 0.5 });
        observer.observe(element);

        return () => {
            observer?.disconnect();
            tween?.kill();
            if (element) element.textContent = text;
        };
    }, [text, speed, reduced]);

    const Tag = as;
    return (
        <Tag className={className} ref={outerRef}>
            <span className="fx-scramble-text" aria-hidden="true">{text}</span>
            <span className="fx-sr-only">{text}</span>
        </Tag>
    );
};

export default SplitReveal;
