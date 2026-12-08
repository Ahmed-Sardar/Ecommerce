import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { editorialFeature, editorialShots } from '../../lib/sceneAssets';

const STATEMENT = 'The everyday deserves the same care as the occasion. So we choose fewer things, better made, and let them earn their place.';

const PRINCIPLES = [
    { title: 'Buy once, keep longer', text: 'Materials and construction chosen for the fifth year, not the first week.' },
    { title: 'Colour is a material', text: 'Palettes with a point of view, built to sit next to what you already own.' },
    { title: 'Leave room for surprise', text: 'One unexpected piece does more for a room than a shelf of safe ones.' },
];

/** Quiet, full-bleed interlude: the story turns from product to point of view. */
const ManifestoScene = () => {
    const ref = useRef(null);

    useLayoutEffect(() => {
        const section = ref.current;
        if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const context = gsap.context(() => {
            gsap.fromTo(
                '.manifesto-word',
                { opacity: 0.16 },
                {
                    opacity: 1,
                    ease: 'none',
                    stagger: 0.06,
                    scrollTrigger: {
                        trigger: section,
                        start: 'top 72%',
                        end: 'bottom 74%',
                        scrub: 0.5,
                    },
                },
            );

            gsap.fromTo(
                '.manifesto-shot img',
                { yPercent: -5, scale: 1.06 },
                {
                    yPercent: 5,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true,
                    },
                },
            );
        }, section);

        ScrollTrigger.refresh();
        return () => context.revert();
    }, []);

    return (
        <section className="manifesto" id="point-of-view" ref={ref} aria-labelledby="manifesto-title">
            <span className="manifesto-grain" aria-hidden="true" />
            <span className="manifesto-watermark" aria-hidden="true">slowly.</span>

            <div className="scene-inner manifesto-inner">
                <header className="manifesto-head">
                    <p className="scene-eyebrow">INTERLUDE / THE POINT OF VIEW</p>
                    <h2 id="manifesto-title">A slower kind<br />of <em>luxury.</em></h2>
                    <p className="manifesto-intro">
                        Not a season. Not a trend. A way of choosing that starts with how
                        something feels on the tenth day, not the first.
                    </p>
                </header>

                <div className="manifesto-body">
                    <p className="manifesto-statement" aria-label={STATEMENT}>
                        {STATEMENT.split(' ').map((word, index) => (
                            <span className="manifesto-word" key={`${word}-${index}`} aria-hidden="true">
                                {word}{' '}
                            </span>
                        ))}
                    </p>

                    <ol className="manifesto-principles">
                        {PRINCIPLES.map((principle, index) => (
                            <li key={principle.title}>
                                <span>0{index + 1}</span>
                                <div>
                                    <strong>{principle.title}</strong>
                                    <p>{principle.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>

                    <Link className="manifesto-link" to="/page/1">
                        Step into the collection
                        <FiArrowUpRight aria-hidden="true" />
                    </Link>
                </div>

                <div className="manifesto-media" aria-hidden="true">
                    <figure className="manifesto-shot shot-a">
                        <img src={editorialFeature} alt="" loading="lazy" decoding="async" />
                    </figure>
                    <figure className="manifesto-shot shot-b">
                        <img src={editorialShots[0]} alt="" loading="lazy" decoding="async" />
                    </figure>
                    <span className="manifesto-stamp">EST. 2026<br />LESS, BETTER.</span>
                </div>
            </div>
        </section>
    );
};

export default ManifestoScene;
