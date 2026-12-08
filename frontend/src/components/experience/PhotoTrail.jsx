import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/webgl';

/**
 * Cursor photo trail. Images live on a pointer-events:none layer beneath the
 * section's content, so text, links and shopping controls are never blocked.
 * Touch devices get a tap burst instead of a hover trail.
 */
const PhotoTrail = ({ images = [], className = '', maxImages = 8, distance = 54 }) => {
    const hostRef = useRef(null);
    const layerRef = useRef(null);

    useEffect(() => {
        const host = hostRef.current;
        const layer = layerRef.current;
        if (!host || !layer || images.length === 0 || prefersReducedMotion()) return undefined;

        const nodes = Array.from(layer.querySelectorAll('img'));
        if (!nodes.length) return undefined;

        let cursor = 0;
        let lastX = 0;
        let lastY = 0;
        let lastTime = 0;
        let hasPoint = false;

        const inside = (x, y) => {
            const rect = host.getBoundingClientRect();
            return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        };

        const spawn = (x, y, power = 1) => {
            const rect = host.getBoundingClientRect();
            if (!rect.width) return;
            const node = nodes[cursor % nodes.length];
            cursor += 1;

            gsap.killTweensOf(node);
            gsap.set(node, {
                x: x - rect.left,
                y: y - rect.top,
                xPercent: -50,
                yPercent: -50,
                scale: 0.7,
                opacity: 0,
                rotate: (Math.random() - 0.5) * 20,
            });

            gsap.timeline()
                .to(node, {
                    opacity: 0.9 * power,
                    scale: 1,
                    duration: 0.34,
                    ease: 'power3.out',
                })
                .to(node, {
                    y: y - rect.top + 74,
                    scale: 0.94,
                    opacity: 0,
                    rotate: (Math.random() - 0.5) * 30,
                    duration: 1.05,
                    ease: 'power2.in',
                }, 0.42);
        };

        const onMove = (event) => {
            if (event.pointerType !== 'mouse' || !inside(event.clientX, event.clientY)) return;
            const now = performance.now();
            if (!hasPoint) {
                lastX = event.clientX;
                lastY = event.clientY;
                hasPoint = true;
                lastTime = now;
                return;
            }
            const travel = Math.hypot(event.clientX - lastX, event.clientY - lastY);
            if (travel < distance || now - lastTime < 40) return;
            lastX = event.clientX;
            lastY = event.clientY;
            lastTime = now;
            spawn(event.clientX, event.clientY);
        };

        const onDown = (event) => {
            if (event.pointerType === 'mouse' || !inside(event.clientX, event.clientY)) return;
            // Touch: a small fan of images around the tap point.
            spawn(event.clientX, event.clientY, 0.85);
            window.setTimeout(() => spawn(event.clientX + 34, event.clientY - 20, 0.7), 90);
            window.setTimeout(() => spawn(event.clientX - 30, event.clientY + 24, 0.6), 170);
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown, { passive: true });

        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onDown);
            gsap.killTweensOf(nodes);
            gsap.set(nodes, { opacity: 0 });
        };
    }, [images, distance]);

    if (!images.length) return null;

    return (
        <div ref={hostRef} className={`fx-trail ${className}`} aria-hidden="true">
            <div className="fx-trail-layer" ref={layerRef}>
                {images.slice(0, maxImages).map((src, index) => (
                    <img key={`${src}-${index}`} src={src} alt="" loading="lazy" decoding="async" draggable="false" />
                ))}
            </div>
        </div>
    );
};

export default PhotoTrail;
