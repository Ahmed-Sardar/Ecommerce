import * as THREE from 'three';

let cachedSupport;

/** Feature detection runs once; every effect falls back to a plain image when this is false. */
export const supportsWebGL = () => {
    if (cachedSupport !== undefined) return cachedSupport;
    try {
        const canvas = document.createElement('canvas');
        cachedSupport = Boolean(
            window.WebGLRenderingContext &&
            (canvas.getContext('webgl2') || canvas.getContext('webgl')),
        );
    } catch {
        cachedSupport = false;
    }
    return cachedSupport;
};

export const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clampDpr = (max = 1.6) => Math.min(window.devicePixelRatio || 1, max);

export const isCoarsePointer = () =>
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export const FULLSCREEN_VERTEX = /* glsl */`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
    }
`;

/** Aspect-fill UVs so photography is cropped like object-fit: cover. */
export const COVER_UV = /* glsl */`
    vec2 coverUv(vec2 uv, float imageAspect, float canvasAspect) {
        if (canvasAspect > imageAspect) {
            return vec2(uv.x, (uv.y - 0.5) * (imageAspect / canvasAspect) + 0.5);
        }
        return vec2((uv.x - 0.5) * (canvasAspect / imageAspect) + 0.5, uv.y);
    }
`;

export const NOISE_GLSL = /* glsl */`
    float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }
    float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 4; i++) {
            value += amplitude * valueNoise(p);
            p *= 2.03;
            amplitude *= 0.5;
        }
        return value;
    }
`;

/**
 * Builds an orthographic fullscreen shader stage on the provided canvas.
 * Callers own the uniforms and the render loop; this owns GPU resources.
 */
export const createShaderStage = (canvas, { fragmentShader, uniforms = {}, dprCap = 1.6 }) => {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(clampDpr(dprCap));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERTEX,
        fragmentShader,
        uniforms: {
            uResolution: { value: new THREE.Vector2(1, 1) },
            uTime: { value: 0 },
            ...uniforms,
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
    });
    scene.add(new THREE.Mesh(geometry, material));

    const resize = () => {
        const width = Math.max(1, canvas.clientWidth || canvas.parentElement?.clientWidth || 1);
        const height = Math.max(1, canvas.clientHeight || canvas.parentElement?.clientHeight || 1);
        renderer.setSize(width, height, false);
        material.uniforms.uResolution.value.set(width, height);
        return { width, height };
    };

    const render = () => renderer.render(scene, camera);

    const dispose = () => {
        geometry.dispose();
        material.dispose();
        // Never force-lose the context here: React StrictMode remounts the same
        // canvas in development, and a lost context cannot be re-initialised.
        renderer.dispose();
    };

    resize();

    return { renderer, scene, camera, material, geometry, uniforms: material.uniforms, resize, render, dispose };
};

export const loadTexture = (renderer, src) => new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
        src,
        (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.generateMipmaps = false;
            texture.minFilter = THREE.LinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.wrapS = THREE.ClampToEdgeWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
            resolve(texture);
        },
        undefined,
        () => reject(new Error(`Could not load texture: ${src}`)),
    );
});

export const watchVisibility = (element, onChange, margin = '180px') => {
    const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { rootMargin: margin });
    observer.observe(element);
    return () => observer.disconnect();
};

export const watchResize = (element, onChange) => {
    const observer = new ResizeObserver(onChange);
    observer.observe(element);
    return () => observer.disconnect();
};
