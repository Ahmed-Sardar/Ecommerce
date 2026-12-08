import { useEffect, useRef, useState } from 'react';
import { motion as Motion, useMotionValueEvent, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import {
    COVER_UV,
    NOISE_GLSL,
    createShaderStage,
    loadTexture,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';

/**
 * Liquid-pour transition: a glossy, noise-edged sheet of liquid flows down the
 * frame on scroll, refracting the outgoing image and revealing the incoming one.
 */
const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    uniform sampler2D uFrom;
    uniform sampler2D uTo;
    uniform vec2 uResolution;
    uniform float uImageAspect;
    uniform float uTime;
    uniform float uProgress;

    ${NOISE_GLSL}
    ${COVER_UV}

    void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 uv = vUv;

        float flow = fbm(uv * vec2(2.4, 3.4) + vec2(0.0, uTime * 0.08));
        float front = mix(1.15, -0.15, uProgress) + (flow - 0.5) * 0.24;
        float liquid = smoothstep(front - 0.09, front + 0.09, uv.y);

        // Refraction band that travels with the liquid edge.
        float band = 1.0 - smoothstep(0.0, 0.13, abs(uv.y - front));
        vec2 wobble = vec2(
            sin(uv.y * 42.0 + uTime * 1.4) * 0.006,
            cos(uv.x * 30.0 - uTime) * 0.004
        ) * band;

        vec3 from = texture2D(uFrom, coverUv(uv + wobble, uImageAspect, aspect)).rgb;
        vec3 to = texture2D(uTo, coverUv(uv - wobble * 0.6, uImageAspect, aspect)).rgb;
        vec3 color = mix(from, to, liquid);

        // A glossy, slightly warm rim along the pour.
        float gloss = band * (0.35 + 0.25 * sin(uv.x * 16.0 + uTime * 0.8));
        color += gloss * vec3(0.7, 0.68, 0.58);
        color *= 1.0 - band * 0.12;
        color += liquid * 0.02;

        gl_FragColor = vec4(color, 1.0);
    }
`;

const LiquidPour = ({
    from,
    to,
    eyebrow,
    title,
    description,
    ctaTo = '/page/1',
    ctaLabel = 'Shop the campaign',
    caption = 'A LIQUID TRANSITION',
}) => {
    const sectionRef = useRef(null);
    const canvasRef = useRef(null);
    const stageRef = useRef(null);
    const reduced = useReducedMotion();
    const [failed, setFailed] = useState(false);
    const enabled = supportsWebGL() && !reduced && !failed;

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const copyOpacity = useTransform(scrollYProgress, [0, 0.14, 0.78, 1], [0, 1, 1, 0.35]);
    const copyY = useTransform(scrollYProgress, [0, 1], [30, -30]);

    useMotionValueEvent(scrollYProgress, 'change', (value) => {
        if (!stageRef.current) return;
        stageRef.current.uniforms.uProgress.value = Math.min(1, Math.max(0, (value - 0.06) / 0.84));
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
                    (second.image?.width || 1) / (second.image?.height || 1);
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
            stage.uniforms.uTime.value = performance.now() / 1000;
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
            className={`fx-pour ${enabled ? '' : 'is-static'}`}
            aria-label="Promotional campaign"
        >
            <div className="fx-pour-sticky">
                <img className="fx-pour-static" src={to} alt="" aria-hidden={enabled} loading="lazy" decoding="async" />
                {enabled && <canvas ref={canvasRef} className="fx-pour-canvas" aria-hidden="true" />}
                <div className="fx-pour-shade" aria-hidden="true" />
                <Motion.div className="fx-pour-copy" style={enabled ? { opacity: copyOpacity, y: copyY } : undefined}>
                    <p className="luxe-eyebrow">{eyebrow}</p>
                    <h2>{title}</h2>
                    {description && <p className="fx-pour-description">{description}</p>}
                    <Link to={ctaTo} className="fx-pour-cta">
                        {ctaLabel} <FiArrowRight aria-hidden="true" />
                    </Link>
                    <span className="fx-pour-caption">{caption}</span>
                </Motion.div>
            </div>
        </section>
    );
};

export default LiquidPour;
