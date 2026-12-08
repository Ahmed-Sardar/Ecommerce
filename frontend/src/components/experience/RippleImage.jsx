import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
    COVER_UV,
    NOISE_GLSL,
    createShaderStage,
    loadTexture,
    prefersReducedMotion,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';

/**
 * Pond-ripple / fabric-distortion image with an optional liquid reveal on mount.
 * The photograph underneath stays in the DOM (alt text + no-WebGL fallback), the
 * shader is purely a decorative layer and never intercepts pointer events.
 */
const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    uniform sampler2D uTexture;
    uniform vec2 uResolution;
    uniform float uImageAspect;
    uniform float uTime;
    uniform float uProgress;
    uniform float uReveal;
    uniform float uMode;
    uniform float uStrength;
    uniform vec4 uRipples[8];

    ${NOISE_GLSL}
    ${COVER_UV}

    void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 uv = vUv;
        vec2 offset = vec2(0.0);
        float shine = 0.0;

        for (int i = 0; i < 8; i++) {
            vec4 ripple = uRipples[i];
            if (ripple.w <= 0.0) continue;
            float age = uTime - ripple.z;
            if (age < 0.0 || age > 3.4) continue;
            vec2 delta = (uv - ripple.xy) * vec2(aspect, 1.0);
            float dist = length(delta);
            float wave = sin(dist * 40.0 - age * 8.5) * exp(-dist * 8.5) * exp(-age * 1.6);
            offset += normalize(delta + vec2(0.0001)) * wave * 0.018 * ripple.w * uStrength;
            shine += wave * 0.07 * ripple.w;
        }

        // Fabric breathes; water shimmers.
        offset += vec2(
            sin(uv.y * 9.0 + uTime * 0.6) * 0.004,
            cos(uv.x * 6.0 - uTime * 0.45) * 0.003
        ) * uMode;
        offset += vec2(
            sin(uv.x * 18.0 + uTime * 1.2),
            cos(uv.y * 15.0 - uTime * 0.9)
        ) * 0.0008 * (1.0 - uMode);

        vec2 sampleUv = coverUv(uv + offset, uImageAspect, aspect);
        vec3 color = texture2D(uTexture, sampleUv).rgb;
        color *= 1.0 + shine + offset.x * 5.0;

        float mask = 1.0;
        float rim = 0.0;
        if (uReveal > 0.5) {
            float front = mix(1.12, -0.14, uProgress);
            float noise = fbm(uv * vec2(3.0, 4.2) + vec2(0.0, uTime * 0.06));
            front += (noise - 0.5) * 0.22;
            mask = smoothstep(front - 0.02, front + 0.16, uv.y);
            rim = (1.0 - smoothstep(0.0, 0.2, abs(uv.y - front))) * (1.0 - uProgress * 0.45);
            color += rim * vec3(0.26, 0.25, 0.2);
        }

        gl_FragColor = vec4(color, mask);
    }
`;

const RippleImage = ({
    src,
    alt = '',
    className = '',
    mode = 'water',
    strength = 1,
    reveal = false,
    draggable = false,
    loading = 'lazy',
    priority = false,
    fallback = '/images/placeholder.svg',
}) => {
    const hostRef = useRef(null);
    const canvasRef = useRef(null);
    const [failed, setFailed] = useState(false);
    const enabled = supportsWebGL() && !prefersReducedMotion();

    useEffect(() => {
        if (!enabled) return undefined;
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return undefined;

        let stage;
        try {
            stage = createShaderStage(canvas, {
                fragmentShader: FRAGMENT,
                dprCap: 1.5,
                uniforms: {
                    uTexture: { value: null },
                    uImageAspect: { value: 1 },
                    uProgress: { value: reveal ? 0 : 1 },
                    uReveal: { value: reveal ? 1 : 0 },
                    uMode: { value: mode === 'fabric' ? 1 : 0 },
                    uStrength: { value: strength },
                    uRipples: {
                        value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)),
                    },
                },
            });
        } catch {
            // No context: the photograph beneath the canvas remains the fallback.
            return undefined;
        }

        let disposed = false;
        let visible = true;
        let frame = 0;
        let rippleCursor = 0;
        let lastMove = 0;
        let texture = null;
        const started = performance.now();
        const ripples = stage.uniforms.uRipples.value;

        const load = () => {
            loadTexture(stage.renderer, src)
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

                    if (reveal) {
                        const start = performance.now();
                        const tickReveal = () => {
                            if (disposed) return;
                            const p = Math.min(1, (performance.now() - start) / 1750);
                            stage.uniforms.uProgress.value = 1 - Math.pow(1 - p, 3);
                            if (p < 1) requestAnimationFrame(tickReveal);
                        };
                        requestAnimationFrame(tickReveal);
                    }
                })
                .catch(() => {
                    if (!disposed) setFailed(true);
                });
        };
        load();

        const pushRipple = (clientX, clientY, power) => {
            const rect = host.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const x = (clientX - rect.left) / rect.width;
            const y = 1 - (clientY - rect.top) / rect.height;
            if (x < -0.1 || x > 1.1 || y < -0.1 || y > 1.1) return;
            const time = (performance.now() - started) / 1000;
            const ripple = ripples[rippleCursor % ripples.length];
            ripple.set(x, y, time, power);
            rippleCursor += 1;
        };

        const onMove = (event) => {
            if (event.pointerType === 'touch') return;
            const now = performance.now();
            if (now - lastMove < 110) return;
            lastMove = now;
            pushRipple(event.clientX, event.clientY, 0.32);
        };
        const onDown = (event) => pushRipple(event.clientX, event.clientY, 1);
        const onTouch = (event) => {
            const touch = event.changedTouches?.[0];
            if (touch) pushRipple(touch.clientX, touch.clientY, 0.9);
        };

        host.addEventListener('pointermove', onMove, { passive: true });
        host.addEventListener('pointerdown', onDown, { passive: true });
        host.addEventListener('touchstart', onTouch, { passive: true });

        const stopVisibility = watchVisibility(host, (isVisible) => { visible = isVisible; });
        const stopResize = watchResize(host, () => stage.resize());

        const render = () => {
            frame = requestAnimationFrame(render);
            if (disposed) return;
            if (!visible || document.hidden) return;
            stage.uniforms.uTime.value = (performance.now() - started) / 1000;
            stage.render();
        };
        frame = requestAnimationFrame(render);

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            host.removeEventListener('pointermove', onMove);
            host.removeEventListener('pointerdown', onDown);
            host.removeEventListener('touchstart', onTouch);
            stopVisibility();
            stopResize();
            texture?.dispose();
            stage.dispose();
        };
    }, [src, mode, strength, reveal, enabled]);

    return (
        <div ref={hostRef} className={`fx-media ${className}`}>
            <img
                className="fx-media-img"
                src={src || fallback}
                alt={alt}
                loading={loading}
                fetchPriority={priority ? 'high' : undefined}
                decoding="async"
                draggable={draggable}
                onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallback;
                }}
            />
            {enabled && !failed && (
                <canvas ref={canvasRef} className="fx-canvas" aria-hidden="true" />
            )}
        </div>
    );
};

export default RippleImage;
