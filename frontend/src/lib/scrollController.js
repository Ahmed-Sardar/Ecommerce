let lenisInstance = null;

export const setLenisInstance = (instance) => {
    lenisInstance = instance;
};

export const getLenis = () => lenisInstance;

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const scrollToTop = (immediate = true) => {
    if (lenisInstance) {
        lenisInstance.scrollTo(0, { immediate });
        return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
};

export const scrollToElement = (target, offset = -112) => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) return;
    if (lenisInstance) {
        lenisInstance.scrollTo(element, { offset, immediate: reducedMotion() });
        return;
    }
    element.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
};
