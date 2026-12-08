import { useEffect, useRef, useState } from 'react';
import { motion as Motion, useMotionValueEvent, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import {
    COVER_UV,
    createShaderStage,
    loadTexture,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';
import CursorParticles from './CursorParticles';

/**
 * Pixel / particle disintegration between two photographs. Every cell breaks
 * away on its own schedule, drifts with a seeded vector and reveals the next
 * image underneath. Driven by scroll, no scroll hijacking.
 */
const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    uniform sampler2D uFrom;
    uniform sampler2D uTo;
    uniform vec2 uResolution;
    uniform float uImageAspect;
    uniform float uProgress;

    ${COVER_UV}

    float rand(vec2 p) {
        p = fract(p * vec2(443.897, 441.423));
        p += dot(p, p + 19.19);
        return fract(p.x * p.y);
    }
    vec2 rand2(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return fract(sin(p) * 43758.5453);
    }

    void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 grid = vec2(74.0, 92.0);
        vec2 cell = floor(vUv * grid);
        float seed = rand(cell);

        float local = clamp((uProgress * 1.3 - seed * 0.42) / 0.58, 0.0, 1.0);
        local = local * local * (3.0 - 2.0 * local);

        vec2 dir = normalize(rand2(cell) - 0.5 + vec2(0.0001));
        vec2 drift = dir * local * 0.17 + vec2(0.0, -local * local * 0.15);
        vec2 uvA = coverUv(vUv + drift, uImageAspect, aspect);

        vec3 a = texture2D(uFrom, clamp(uvA, 0.001, 0.999)).rgb;
        vec3 b = texture2D(uTo, coverUv(vUv, uImageAspect, aspect)).rgb;

        vec2 f = fract(vUv * grid) - 0.5;
        float halfSize = 0.505 * (1.0 - local);
        float cellMask = step(max(abs(f.x), abs(f.y)), halfSize);

        vec3 color = mix(b, a, cellMask);
        float rim = step(0.035, abs(max(abs(f.x), abs(f.y)) - halfSize)) * (1.0 - local) * cellMask;
        color += rim * vec3(0.34, 0.32, 0.26);

        float fringe = local * (1.0 - local) * 5.0;
        color.r += fringe * 0.07 * (a.r - b.r);
        color.b -= fringe * 0.06 * (a.b - b.b);

        gl_FragColor = vec4(color, 1.0);
    }
`;

const PixelDissolve = ({
    from,
    to,
    eyebrow = 'THE STORY, IN PARTICLES',
    title,
    description,
    ctaTo = '/page/1',
    ctaLabel = 'Explore the edit',
    dust = false,
}) => {
    const sectionRef = useRef(null);
    const canvasRef = useRef(null);
    const stageRef = useRef(null);
    const reduced = useReducedMotion();
    const [failed, setFailed] = useState(false);
    const enabled = supportsWebGL() && !reduced && !failed;

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const copyOpacity = useTransform(scrollYProgress, [0, 0.16, 0.72, 1], [0, 1, 1, 0.3]);

    useMotionValueEvent(scrollYProgress, 'change', (value) => {
        if (!stageRef.current) return;
        stageRef.current.uniforms.uProgress.value = Math.min(1, Math.max(0, (value - 0.12) / 0.72));
    });

    useEffect(() => {
        if (!enabled) return undefined;
        const canvas = canvasRef.current;
        const section = sectionRef.current;
        if (!canvas || !section) return undefined;

        let stage;
        try {
            stage = createShaderStage(canvas, {
                fragmentShader: FRAGMENT,
                dprCap: 1.5,
                uniforms: {
                    uFrom: { value: null },
                    uTo: { value: null },
                    uImageAspect: { value: 1 },
                    uProgress: { value: 0 },
                },
            });
        } catch {
            // Keep the static campaign image beneath as the fallback.
            return undefined;
        }
        stageRef.current = stage;

        let disposed = false;
        let visible = true;
        let frame = 0;
        let textures = [];

        Promise.all([loadTexture(stage.renderer, from), loadTexture(stage.renderer, to)])
            .then(([first, second]) => {
                if (disposed) {
                    first.dispose();
                    second.dispose();
                    return;
                }
                textures = [first, second];
                stage.uniforms.uFrom.value = first;
                stage.uniforms.uTo.value = second;
                stage.uniforms.uImageAspect.value =
                    (first.image?.width || 1) / (first.image?.height || 1);
                stage.resize();
            })
            .catch(() => {
                if (!disposed) setFailed(true);
            });

        const stopVisibility = watchVisibility(section, (isVisible) => { visible = isVisible; });
        const stopResize = watchResize(canvas.parentElement || section, () => stage.resize());

        const render = () => {
            frame = requestAnimationFrame(render);
            if (disposed || !visible || document.hidden) return;
            stage.render();
        };
        frame = requestAnimationFrame(render);

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            stopVisibility();
            stopResize();
            textures.forEach((texture) => texture.dispose());
            stage.dispose();
            stageRef.current = null;
        };
    }, [enabled, from, to]);

    return (
        <section
            ref={sectionRef}
            className={`fx-dissolve ${enabled ? '' : 'is-static'}`}
            aria-label="Image disintegration story"
        >
            <div className="fx-dissolve-sticky">
                <img className="fx-dissolve-static" src={to} alt="" aria-hidden={enabled} loading="lazy" decoding="async" />
                {enabled && <canvas ref={canvasRef} className="fx-dissolve-canvas" aria-hidden="true" />}
                <div className="fx-dissolve-shade" aria-hidden="true" />
                {dust && <CursorParticles className="fx-dissolve-dust" tone="prism" />}
                <Motion.div className="fx-dissolve-copy" style={enabled ? { opacity: copyOpacity } : undefined}>
                    <p className="luxe-eyebrow">{eyebrow}</p>
                    <h2>{title}</h2>
                    {description && <p>{description}</p>}
                    <Link to={ctaTo} className="fx-dissolve-cta">
                        {ctaLabel} <FiArrowUpRight aria-hidden="true" />
                    </Link>
                </Motion.div>
            </div>
        </section>
    );
};

export default PixelDissolve;
