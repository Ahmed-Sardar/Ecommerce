import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { scrollToElement, setLenisInstance } from './scrollController';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One scroll system for the whole app. Native scrolling stays in charge on
 * touch devices and whenever the visitor prefers reduced motion.
 */
export const SmoothScroll = ({ children }) => {
    useEffect(() => {
        if (reducedMotion()) return undefined;

        const lenis = new Lenis({
            duration: 1.1,
            smoothWheel: true,
            wheelMultiplier: 0.92,
            touchMultiplier: 1.4,
            syncTouch: false,
            autoRaf: false,
        });
        setLenisInstance(lenis);

        const update = () => ScrollTrigger.update();
        lenis.on('scroll', update);

        const tick = (time) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const onAnchorClick = (event) => {
            const anchor = event.target.closest?.('a[href*="#"]');
            if (!anchor) return;
            const url = new URL(anchor.href, window.location.href);
            if (url.pathname !== window.location.pathname || !url.hash || url.hash.length < 2) return;
            const target = document.querySelector(url.hash);
            if (!target) return;
            event.preventDefault();
            scrollToElement(target);
            window.history.pushState(null, '', url.hash);
        };
        document.addEventListener('click', onAnchorClick);

        // Fonts and product images change section heights; keep triggers honest.
        const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 600);

        return () => {
            window.clearTimeout(refreshTimer);
            document.removeEventListener('click', onAnchorClick);
            gsap.ticker.remove(tick);
            lenis.off('scroll', update);
            lenis.destroy();
            setLenisInstance(null);
        };
    }, []);

    return children;
};

export default SmoothScroll;
