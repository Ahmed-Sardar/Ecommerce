import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useMotionValue, useMotionValueEvent } from 'framer-motion';
import {
    COVER_UV,
    clampDpr,
    loadTexture,
    prefersReducedMotion,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';
import { gsap } from '../../lib/gsap';

/**
 * Layered-depth product study. No 3D model files ship with this storefront, so
 * instead of faking one this renders the real product photograph on a curved
 * mesh in a perspective scene: pointer + scroll drive genuine 3D rotation, with
 * a moving specular sheen and chromatic reconstruction on scene changes.
 */
const VERTEX = /* glsl */`
    varying vec2 vUv;
    varying float vDepth;
    uniform float uTime;

    void main() {
        vUv = uv;
        vec3 p = position;
        float bulge = sin(uv.y * 3.14159) * 0.07 + sin(uv.x * 3.14159) * 0.035;
        p.z += bulge;
        p.x += sin(uv.y * 5.0 + uTime * 0.5) * 0.004;
        vDepth = bulge;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
`;

const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    varying float vDepth;
    uniform sampler2D uTexture;
    uniform float uImageAspect;
    uniform float uTime;
    uniform float uChroma;
    uniform vec2 uPointer;

    ${COVER_UV}

    void main() {
        const float planeAspect = 2.55 / 3.15;
        vec2 shift = vec2(0.0015 + uChroma * 0.018, 0.0);
        vec2 uv = vUv + (uPointer - 0.5) * 0.006;

        float r = texture2D(uTexture, coverUv(uv + shift, uImageAspect, planeAspect)).r;
        float g = texture2D(uTexture, coverUv(uv, uImageAspect, planeAspect)).g;
        float b = texture2D(uTexture, coverUv(uv - shift, uImageAspect, planeAspect)).b;
        vec3 color = vec3(r, g, b);

        float sheen = pow(max(0.0, sin((vUv.x + vUv.y) * 3.14159 + uTime * 0.16)), 7.0) * 0.11;
        color += sheen;
        color *= 1.0 + vDepth * 0.85;
        color = mix(color, color * vec3(1.015, 1.0, 0.975), 0.6);

        vec2 q = abs(vUv - 0.5) - vec2(0.5 - 0.018);
        float distanceToEdge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.018;
        float mask = 1.0 - smoothstep(-0.0025, 0.0025, distanceToEdge);

        gl_FragColor = vec4(color, mask);
    }
`;

const ProductDepth = ({
    src,
    alt = '',
    className = '',
    progress,
    chromaKey = 0,
    fallback = '/images/placeholder.svg',
}) => {
    const hostRef = useRef(null);
    const canvasRef = useRef(null);
    const apiRef = useRef(null);
    const progressRef = useRef(0);
    const localProgress = useMotionValue(0);
    const scrollProgress = progress || localProgress;
    const [paintedSrc, setPaintedSrc] = useState(null);
    const [failed, setFailed] = useState(false);
    const painted = paintedSrc === src;
    const enabled = supportsWebGL() && !prefersReducedMotion();

    useMotionValueEvent(scrollProgress, 'change', (value) => {
        progressRef.current = value;
        apiRef.current?.setProgress(value);
    });

    useEffect(() => {
        if (!enabled) return undefined;
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                premultipliedAlpha: false,
                powerPreference: 'high-performance',
            });
        } catch {
            // Context creation failed; the photograph remains as the fallback.
            return undefined;
        }
        renderer.setPixelRatio(clampDpr(1.6));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
        camera.position.set(0, 0, 5);

        const group = new THREE.Group();
        scene.add(group);

        const geometry = new THREE.PlaneGeometry(2.55, 3.15, 40, 40);
        const material = new THREE.ShaderMaterial({
            vertexShader: VERTEX,
            fragmentShader: FRAGMENT,
            uniforms: {
                uTexture: { value: null },
                uImageAspect: { value: 1 },
                uTime: { value: 0 },
                uChroma: { value: 0 },
                uPointer: { value: new THREE.Vector2(0.5, 0.5) },
                uProgress: { value: 0 },
            },
            transparent: true,
            depthWrite: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        group.add(mesh);

        const particleCount = window.matchMedia('(pointer: coarse)').matches ? 60 : 150;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i += 1) {
            positions[i * 3] = (Math.random() - 0.5) * 7;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 3 - 1.2;
        }
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMaterial = new THREE.PointsMaterial({
            color: 0x8d8f79,
            size: 0.028,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
        });
        const points = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(points);

        let texture = null;
        let disposed = false;
        let visible = true;
        let frame = 0;
        const pointer = { x: 0, y: 0 };
        const target = { x: 0, y: 0 };
        const clock = new THREE.Clock();

        const resize = () => {
            const width = Math.max(1, host.clientWidth);
            const height = Math.max(1, host.clientHeight);
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };
        resize();

        const setProgress = (value) => {
            material.uniforms.uProgress.value = value;
        };

        const spike = () => {
            gsap.fromTo(
                material.uniforms.uChroma,
                { value: 0.95 },
                { value: 0, duration: 1.05, ease: 'power2.out' },
            );
        };

        const load = (url) => loadTexture(renderer, url).then((loaded) => {
            if (disposed) {
                loaded.dispose();
                return;
            }
            texture?.dispose();
            texture = loaded;
            material.uniforms.uTexture.value = loaded;
            material.uniforms.uImageAspect.value =
                (loaded.image?.width || 1) / (loaded.image?.height || 1);
            resize();
            setPaintedSrc(url);
            spike();
        });

        apiRef.current = { setProgress, spike, load };

        const onPointerMove = (event) => {
            const rect = host.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        const onPointerLeave = () => {
            target.x = 0;
            target.y = 0;
        };
        host.addEventListener('pointermove', onPointerMove, { passive: true });
        host.addEventListener('pointerleave', onPointerLeave);

        const stopVisibility = watchVisibility(host, (isVisible) => { visible = isVisible; });
        const stopResize = watchResize(host, resize);

        const render = () => {
            frame = requestAnimationFrame(render);
            if (disposed || !visible || document.hidden) return;
            const time = clock.getElapsedTime();
            pointer.x += (target.x - pointer.x) * 0.06;
            pointer.y += (target.y - pointer.y) * 0.06;

            const scroll = progressRef.current;
            group.rotation.y = -0.34 + scroll * 0.9 + pointer.x * 0.3;
            group.rotation.x = pointer.y * -0.16 + Math.sin(time * 0.5) * 0.02;
            group.position.y = Math.sin(time * 0.7) * 0.03;

            material.uniforms.uTime.value = time;
            material.uniforms.uPointer.value.set(pointer.x * 0.5 + 0.5, pointer.y * 0.5 + 0.5);
            points.rotation.y = time * 0.035;
            renderer.render(scene, camera);
        };
        frame = requestAnimationFrame(render);

        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            host.removeEventListener('pointermove', onPointerMove);
            host.removeEventListener('pointerleave', onPointerLeave);
            stopVisibility();
            stopResize();
            texture?.dispose();
            geometry.dispose();
            material.dispose();
            particleGeometry.dispose();
            particleMaterial.dispose();
            // Keep the context alive for StrictMode's immediate remount.
            renderer.dispose();
            apiRef.current = null;
        };
    }, [enabled]);

    useEffect(() => {
        if (!enabled || failed) return undefined;
        const api = apiRef.current;
        if (!api) return undefined;
        let cancelled = false;
        api.load(src).catch(() => {
            if (!cancelled) setFailed(true);
        });
        return () => { cancelled = true; };
    }, [src, enabled, failed]);

    useEffect(() => {
        if (!chromaKey) return;
        apiRef.current?.spike();
    }, [chromaKey]);

    return (
        <div ref={hostRef} className={`fx-depth ${className}`}>
            <img
                className={`fx-depth-img ${painted ? 'is-hidden' : ''}`}
                src={src || fallback}
                alt={alt}
                loading="lazy"
                decoding="async"
                onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallback;
                }}
            />
            {enabled && !failed && <canvas ref={canvasRef} className="fx-depth-canvas" aria-hidden="true" />}
        </div>
    );
};

export default ProductDepth;
