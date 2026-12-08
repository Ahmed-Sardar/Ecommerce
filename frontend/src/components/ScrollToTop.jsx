import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollToElement, scrollToTop } from '../lib/scrollController';

const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (!hash) {
            scrollToTop();
            return undefined;
        }
        let observer;
        const findSection = () => {
            const target = document.getElementById(hash.slice(1));
            if (!target) return false;
            scrollToElement(target);
            observer?.disconnect();
            return true;
        };
        const frame = requestAnimationFrame(() => {
            if (!findSection()) {
                observer = new MutationObserver(findSection);
                observer.observe(document.getElementById('main-content'), { childList: true, subtree: true });
            }
        });
        const timeout = setTimeout(() => observer?.disconnect(), 15000);
        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(timeout);
            observer?.disconnect();
        };
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
