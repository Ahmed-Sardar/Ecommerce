import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/webgl';

/**
 * Decorative pointer dust. Pointer-events:none, bounded to its own section and
 * completely disabled for reduced-motion visitors.
 */
const PALETTES = {
    gold: ['172,139,60', '37,39,32'],
    prism: ['255,159,214', '128,216,219', '246,217,107'],
    coral: ['32,33,29', '247,240,229'],
    aqua: ['234,255,251', '128,216,219'],
};

const CursorParticles = ({ className = '', max = 46, tone = 'gold' }) => {
    const hostRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (prefersReducedMotion()) return undefined;
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return undefined;
        const context = canvas.getContext('2d');
        if (!context) return undefined;

        let width = 0;
        let height = 0;
        let frame = 0;
        let visible = true;
        let lastX = 0;
        let lastY = 0;
        let hasPoint = false;
        const particles = [];
        const palette = PALETTES[tone] || PALETTES.gold;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            const rect = host.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const add = (x, y, speed, burst = false) => {
            if (particles.length > max * 2) particles.shift();
            particles.push({
                x,
                y,
                vx: (Math.random() - 0.5) * (burst ? 2.4 : 0.8) - speed * 0.035,
                vy: (Math.random() - 0.5) * (burst ? 2.2 : 0.8) - 0.25,
                life: 1,
                decay: burst ? 0.014 : 0.02,
                size: burst ? 1.6 + Math.random() * 2.2 : 0.9 + Math.random() * 1.6,
                color: palette[Math.floor(Math.random() * palette.length)],
            });
        };

        const onMove = (event) => {
            const rect = host.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
                hasPoint = false;
                return;
            }
            if (!hasPoint) {
                lastX = event.clientX;
                lastY = event.clientY;
                hasPoint = true;
            }
            const speed = Math.min(30, Math.hypot(event.clientX - lastX, event.clientY - lastY));
            lastX = event.clientX;
            lastY = event.clientY;
            if (Math.random() > 0.35) add(x, y, speed);
        };

        const onDown = (event) => {
            const rect = host.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
            for (let i = 0; i < 9; i += 1) add(x, y, 6, true);
        };

        const render = () => {
            frame = requestAnimationFrame(render);
            if (!visible || document.hidden) return;
            context.clearRect(0, 0, width, height);
            for (let i = particles.length - 1; i >= 0; i -= 1) {
                const particle = particles[i];
                particle.life -= particle.decay;
                if (particle.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vx *= 0.97;
                particle.vy = particle.vy * 0.97 - 0.004;
                context.beginPath();
                context.fillStyle = `rgba(${particle.color}, ${0.48 * particle.life})`;
                context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                context.fill();
            }
        };

        const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: '80px' });
        observer.observe(host);
        const resizer = new ResizeObserver(resize);
        resizer.observe(host);

        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown, { passive: true });
        frame = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            resizer.disconnect();
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerdown', onDown);
        };
    }, [max, tone]);

    return (
        <div ref={hostRef} className={`fx-dust ${className}`} aria-hidden="true">
            <canvas ref={canvasRef} className="fx-dust-canvas" />
        </div>
    );
};

export default CursorParticles;
