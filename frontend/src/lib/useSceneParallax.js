import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './webgl';

/**
 * Scene-level GSAP parallax. Each scene owns one small ScrollTrigger timeline
 * for its media, so scenes never animate at the same time and natural scrolling
 * (and reverse scrolling) is preserved.
 */
export const useSceneParallax = (ref, selector, strength = 7) => {
    useEffect(() => {
        const scope = ref.current;
        if (!scope || prefersReducedMotion()) return undefined;
        const media = gsap.utils.toArray(selector, scope);
        if (!media.length) return undefined;

        const context = gsap.context(() => {
            media.forEach((element) => {
                gsap.fromTo(
                    element,
                    { yPercent: -strength },
                    {
                        yPercent: strength,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: scope,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.6,
                        },
                    },
                );
            });
        }, scope);

        ScrollTrigger.refresh();
        return () => context.revert();
    }, [ref, selector, strength]);
};
