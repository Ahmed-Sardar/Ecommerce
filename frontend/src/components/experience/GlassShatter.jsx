import { useEffect, useRef, useState } from 'react';
import {
    motion as Motion,
    useMotionValueEvent,
    useScroll,
    useTransform,
    useReducedMotion,
} from 'framer-motion';
import {
    COVER_UV,
    NOISE_GLSL,
    createShaderStage,
    loadTexture,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';
import { useDesktopMotion } from '../landing/useDesktopMotion';

/**
 * Scroll-driven glass fracture. A textured glass plate is divided into seeded
 * Voronoi shards; each shard rotates, drifts and fades on its own schedule,
 * revealing the featured edit rendered underneath.
 */
const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform vec2 uResolution;
    uniform float uImageAspect;
    uniform float uTime;
    uniform float uProgress;

    ${NOISE_GLSL}
    ${COVER_UV}

    vec2 hash22(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return fract(sin(p) * 43758.5453);
    }

    // xy = nearest distance, z = second nearest, zw = cell centre
    vec4 fracture(vec2 x, vec2 cells) {
        vec2 n = floor(x * cells);
        vec2 f = fract(x * cells);
        float f1 = 8.0;
        float f2 = 8.0;
        vec2 best = vec2(0.0);
        for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
                vec2 g = vec2(float(i), float(j));
                vec2 o = hash22(n + g);
                vec2 r = g + o - f;
                float d = dot(r, r);
                if (d < f1) {
                    f2 = f1;
                    f1 = d;
                    best = n + g;
                } else if (d < f2) {
                    f2 = d;
                }
            }
        }
        return vec4(sqrt(f1), sqrt(f2), (best + 0.5) / cells);
    }

    void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 cells = vec2(9.0, 6.0);
        vec4 v = fracture(vUv, cells);
        float border = 1.0 - smoothstep(0.0, 0.014, v.y - v.x);
        vec2 cellId = floor(v.zw * cells);
        float seed = hash21(cellId);

        // Each shard starts at its own moment for an organic cascade.
        float local = clamp((uProgress - seed * 0.26) / 0.74, 0.0, 1.0);
        local = local * local * (3.0 - 2.0 * local);

        vec2 impact = vec2(0.56, 0.44);
        vec2 dir = normalize(v.zw - impact + vec2(0.0001));
        float angle = (seed - 0.5) * 7.5 * local;
        mat2 spin = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
        vec2 localUv = (vUv - v.zw) * (1.0 - local * 0.16);
        vec2 moved = v.zw + spin * localUv + dir * local * local * (0.55 + seed * 0.65);
        moved.y += local * local * 0.16;

        vec2 sampleUv = coverUv(moved, uImageAspect, aspect);
        vec3 color = texture2D(uTexture, sampleUv).rgb;

        // Glass body: cool tint, fracture edges, travelling reflections.
        color = mix(color, vec3(0.88, 0.92, 0.9), 0.07 + 0.1 * (1.0 - local));
        float streak = smoothstep(0.35, 1.0, sin((vUv.x * 1.3 + vUv.y) * 3.1 + 0.8 + uTime * 0.05));
        color += streak * 0.07 * (1.0 - local);
        color += border * (0.28 + 0.42 * (1.0 - local)) * vec3(0.85, 0.9, 0.87);
        color *= 1.0 + (seed - 0.5) * 0.06 * (1.0 - local);

        // Chromatic fringing at broken edges.
        float fringe = border * (0.08 + local * 0.5);
        color.r += fringe * 0.22;
        color.b += fringe * 0.12;

        float alpha = 1.0 - smoothstep(0.62, 1.0, local);
        alpha *= 1.0 - smoothstep(0.92, 1.0, uProgress);
        gl_FragColor = vec4(color, alpha);
    }
`;

const GlassShatter = ({ image, children, eyebrow = 'THE FEATURED EDIT', title, caption }) => {
    const sectionRef = useRef(null);
    const canvasRef = useRef(null);
    const stageRef = useRef(null);
    const reduced = useReducedMotion();
    const desktop = useDesktopMotion();
    const [failed, setFailed] = useState(false);
    // The pinned fracture is a desktop moment; small screens get the featured
    // edit as a normal section instead of a long, expensive pinned canvas.
    const enabled = supportsWebGL() && desktop && !reduced && !failed;

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end end'],
    });
    const hintOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
    const copyOpacity = useTransform(scrollYProgress, [0, 0.18, 0.42], [1, 1, 0]);
    const copyY = useTransform(scrollYProgress, [0, 0.42], [0, -40]);

    useMotionValueEvent(scrollYProgress, 'change', (value) => {
        if (!stageRef.current) return;
        const progress = Math.min(1, Math.max(0, (value - 0.14) / 0.7));
        stageRef.current.uniforms.uProgress.value = progress;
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
                dprCap: 1.6,
                uniforms: { uTexture: { value: null }, uImageAspect: { value: 1 }, uProgress: { value: 0 } },
            });
        } catch {
            // No WebGL stage: the featured edit underlay remains fully usable.
            return undefined;
        }
        stageRef.current = stage;
        stage.uniforms.uProgress.value = Math.min(1, Math.max(0, (scrollYProgress.get() - 0.14) / 0.7));

        let disposed = false;
        let visible = true;
        let frame = 0;
        let texture = null;

        loadTexture(stage.renderer, image)
            .then((loaded) => {
                if (disposed) {
                    loaded.dispose();
                    return;
                }
                texture = loaded;
                stage.uniforms.uTexture.value = loaded;
                stage.uniforms.uImageAspect.value =
                    (loaded.image?.width || 1) / (loaded.image?.height || 1);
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
            texture?.dispose();
            stage.dispose();
            stageRef.current = null;
        };
    }, [enabled, image, scrollYProgress]);

    return (
        <section
            className={`fx-shatter ${enabled ? '' : 'is-static'}`}
            ref={sectionRef}
            aria-label="Featured collection revealed through fractured glass"
        >
            <div className="fx-shatter-sticky">
                <div className="fx-shatter-underlay">{children}</div>
                {enabled && <canvas ref={canvasRef} className="fx-shatter-canvas" aria-hidden="true" />}
                {enabled && (
                    <>
                        <Motion.div className="fx-shatter-copy" style={{ opacity: copyOpacity, y: copyY }}>
                            <p className="luxe-eyebrow">{eyebrow}</p>
                            <h2>{title}</h2>
                            {caption && <p className="fx-shatter-caption">{caption}</p>}
                        </Motion.div>
                        <Motion.div className="fx-shatter-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
                            <span className="fx-hint-dot" />
                            <span>SCROLL TO SHATTER THE GLASS</span>
                        </Motion.div>
                    </>
                )}
            </div>
        </section>
    );
};

export default GlassShatter;
