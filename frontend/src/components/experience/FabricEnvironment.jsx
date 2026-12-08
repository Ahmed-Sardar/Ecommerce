import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
    clampDpr,
    prefersReducedMotion,
    supportsWebGL,
    watchResize,
    watchVisibility,
} from '../../lib/webgl';

/**
 * A real 3D cloth sheet: 6k vertices displaced in the vertex shader with three
 * layered folds plus a slow wind. Normals are rebuilt per vertex so the light
 * travels across the folds instead of sliding over a flat photograph. Pointer
 * position lifts the fabric locally.
 */
const VERTEX = /* glsl */`
    uniform float uTime;
    uniform vec2 uPointer;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying float vFold;

    float surface(vec2 p) {
        float folds = sin(p.x * 3.05 + uTime * 0.52) * 0.17
            + sin(p.x * 5.6 - p.y * 2.2 + uTime * 0.34) * 0.075
            + sin(p.y * 1.7 + uTime * 0.22) * 0.06;
        float drape = cos(p.y * 3.4 - uTime * 0.4) * 0.13;
        float lift = length(p - uPointer);
        float wind = sin(lift * 7.0 - uTime * 1.3) * 0.05 * exp(-lift * 1.15);
        return folds + drape + wind;
    }

    void main() {
        vUv = uv;
        vec2 local = position.xy;
        float e = 0.035;
        float h = surface(local);
        float hx = surface(local + vec2(e, 0.0));
        float hy = surface(local + vec2(0.0, e));
        vec3 p = vec3(local, h);
        vec3 tx = normalize(vec3(e, 0.0, hx - h));
        vec3 ty = normalize(vec3(0.0, e, hy - h));
        vNormal = normalize(cross(tx, ty));
        vFold = h;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
`;

const FRAGMENT = /* glsl */`
    varying vec2 vUv;
    varying vec3 vNormal;
    varying float vFold;
    uniform vec3 uLight;
    uniform vec3 uMid;
    uniform vec3 uShade;
    uniform vec3 uAccent;
    uniform float uPointerAmount;

    void main() {
        vec3 n = normalize(vNormal);
        vec3 key = normalize(vec3(-0.45, 0.7, 0.85));
        vec3 fill = normalize(vec3(0.7, -0.2, 0.6));

        float diffuse = clamp(dot(n, key) * 0.5 + 0.5, 0.0, 1.0);
        float bounce = clamp(dot(n, fill) * 0.5 + 0.5, 0.0, 1.0);

        vec3 base = mix(uShade, uMid, smoothstep(0.0, 0.55, vUv.y * 0.7 + vUv.x * 0.3));
        base = mix(base, uLight, smoothstep(0.35, 1.0, diffuse));

        // Woven micro-structure: two rotated fine grids, kept subtle at any zoom.
        float weave = sin(vUv.x * 720.0) * sin(vUv.y * 720.0);
        weave += sin(vUv.x * 210.0 + vUv.y * 210.0) * 0.5;
        base += weave * 0.012;

        // Sheen gathers in the crests of the folds.
        float foldLight = smoothstep(0.02, 0.24, vFold);
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        vec3 halfVec = normalize(key + viewDir);
        float sheen = pow(max(dot(n, halfVec), 0.0), 26.0) * 0.5;
        float glow = foldLight * 0.09 + sheen;

        vec3 color = base * (0.82 + diffuse * 0.3 + bounce * 0.08);
        color += glow * mix(vec3(1.0, 0.98, 0.92), uAccent, 0.28);
        color *= 1.0 + uPointerAmount * 0.05 * foldLight;

        gl_FragColor = vec4(color, 1.0);
    }
`;

const FabricEnvironment = ({ className = '' }) => {
    const hostRef = useRef(null);
    const canvasRef = useRef(null);
    const [failed, setFailed] = useState(false);
    const enabled = supportsWebGL() && !prefersReducedMotion();

    useEffect(() => {
        if (!enabled) return undefined;
        const host = hostRef.current;
        const canvas = canvasRef.current;
        if (!host || !canvas) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: false,
                antialias: true,
                powerPreference: 'high-performance',
            });
        } catch {
            return undefined;
        }
        renderer.setPixelRatio(clampDpr(1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#e3d9c6');

        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
        camera.position.set(0, 0, 4.15);

        const uniforms = {
            uTime: { value: 0 },
            uPointer: { value: new THREE.Vector2(6, 6) },
            uLight: { value: new THREE.Color('#f6efdf') },
            uMid: { value: new THREE.Color('#dccfb6') },
            uShade: { value: new THREE.Color('#8a8a6d') },
            uAccent: { value: new THREE.Color('#b39a63') },
            uPointerAmount: { value: 0 },
        };

        const geometry = new THREE.PlaneGeometry(3.64, 2.36, 128, 84);
        const material = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms });
        const cloth = new THREE.Mesh(geometry, material);
        scene.add(cloth);

        // A soft, angled light shield behind the cloth gives the stage depth.
        const backdrop = new THREE.Mesh(
            new THREE.PlaneGeometry(9, 6),
            new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfc3ac') }),
        );
        backdrop.position.set(0.3, -0.2, -1.6);
        backdrop.rotation.z = -0.22;
        scene.add(backdrop);

        const pointerTarget = new THREE.Vector2();
        let pointerInside = false;

        const resize = () => {
            const width = Math.max(1, host.clientWidth);
            const height = Math.max(1, host.clientHeight);
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            const fit = Math.min(1, width / 760);
            cloth.scale.setScalar(Math.max(0.82, 0.92 + fit * 0.2));
        };
        resize();

        const onPointerMove = (event) => {
            if (event.pointerType === 'touch') return;
            const rect = host.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            pointerInside = true;
            pointerTarget.set(
                ((event.clientX - rect.left) / rect.width - 0.5) * 3.4,
                -((event.clientY - rect.top) / rect.height - 0.5) * 2.2,
            );
        };
        const onPointerLeave = () => { pointerInside = false; };
        host.addEventListener('pointermove', onPointerMove, { passive: true });
        host.addEventListener('pointerleave', onPointerLeave);

        let disposed = false;
        let visible = true;
        let frame = 0;
        let lift = 0;
        const clock = new THREE.Clock();

        const stopVisibility = watchVisibility(host, (isVisible) => { visible = isVisible; });
        const stopResize = watchResize(host, resize);

        const render = () => {
            frame = requestAnimationFrame(render);
            if (disposed || document.hidden) return;
            if (!visible) return;

            const time = clock.getElapsedTime();
            lift += ((pointerInside ? 1 : 0) - lift) * 0.04;
            uniforms.uTime.value = time;
            uniforms.uPointer.value.lerp(pointerTarget, 0.07);
            uniforms.uPointerAmount.value = lift;
            cloth.rotation.z = Math.sin(time * 0.12) * 0.02 + uniforms.uPointer.value.x * 0.015;
            cloth.rotation.x = -uniforms.uPointer.value.y * 0.04;
            backdrop.rotation.z = -0.22 + Math.sin(time * 0.08) * 0.01;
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
            geometry.dispose();
            material.dispose();
            backdrop.geometry.dispose();
            backdrop.material.dispose();
            renderer.dispose();
        };
    }, [enabled]);

    return (
        <div ref={hostRef} className={`fabric-stage ${className}`.trim()} aria-hidden="true">
            <span className="fabric-fallback" />
            {enabled && !failed && (
                <canvas
                    ref={canvasRef}
                    className="fabric-canvas"
                    onError={() => setFailed(true)}
                />
            )}
            <span className="fabric-sheen" />
            <span className="fabric-grain" />
            <span className="fabric-caption">3D CLOTH · LIVE WIND</span>
        </div>
    );
};

export default FabricEnvironment;
