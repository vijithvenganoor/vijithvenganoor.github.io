'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FOCUS_SCENES, type FocusSceneId } from '@/lib/focusScenes';

const SCENE_INDEX: Record<FocusSceneId, number> = {
  calm: 0,
  rain: 1,
  fireplace: 2,
  cosmos: 3,
  stream: 4,
  study: 5,
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexFrom;
  uniform sampler2D uTexTo;
  uniform int uSceneFrom;
  uniform int uSceneTo;
  uniform float uMix;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform float uTexAspect;
  uniform float uMotionScale;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // Cover-fit UV with organic camera breathing (1.02 -> 1.05) & subtle parallax
  vec2 getCoverUv(vec2 uv) {
    float viewAspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 centered = uv - 0.5;
    if (viewAspect > uTexAspect) {
      centered.y *= (uTexAspect / viewAspect);
    } else {
      centered.x *= (viewAspect / uTexAspect);
    }
    float breath = 1.02 + 0.015 * (1.0 + sin(uTime * 0.22)) * uMotionScale;
    centered /= breath;
    centered -= uMouse * 0.014 * uMotionScale;
    return clamp(centered + 0.5, 0.002, 0.998);
  }

  // Realistic Rain-on-Glass droplets + trickling trails
  vec3 rainLayer(vec2 uv, float t, float scale) {
    vec2 aspect = vec2(2.0, 1.0);
    vec2 st = uv * scale * aspect;
    st.y += t * 0.25;
    vec2 gv = fract(st) - 0.5;
    vec2 id = floor(st);
    float n = hash21(id);
    t += n * 6.2831;

    float w = uv.y * 10.0;
    float x = (n - 0.5) * 0.8;
    x += (0.4 - abs(x)) * sin(3.0 * w) * pow(sin(w), 6.0) * 0.45;
    float y = -sin(t + sin(t + sin(t) * 0.5)) * 0.45;
    y -= (gv.x - x) * (gv.x - x);

    vec2 dropPos = (gv - vec2(x, y)) / aspect;
    float drop = smoothstep(0.055, 0.025, length(dropPos));

    vec2 trailPos = (gv - vec2(x, t * 0.25)) / aspect;
    trailPos.y = (fract(trailPos.y * 8.0) - 0.5) / 8.0;
    float trail = smoothstep(0.032, 0.012, length(trailPos));
    float fogTrail = smoothstep(-0.05, 0.05, dropPos.y);
    fogTrail *= smoothstep(0.5, y, gv.y);
    trail *= fogTrail;
    fogTrail *= smoothstep(0.05, 0.04, abs(dropPos.x));

    vec2 offset = drop * dropPos * 28.0 + trail * trailPos * 14.0;
    return vec3(offset, fogTrail);
  }

  vec3 sampleScene(sampler2D tex, int sceneId, vec2 uv) {
    float t = uTime * uMotionScale;

    // 0: CALM (Willow canopy wind + lower lake water ripple)
    if (sceneId == 0) {
      vec2 suv = uv;
      float canopyMask = smoothstep(0.46, 0.86, uv.y);
      float windX = sin(uv.y * 9.0 + uv.x * 5.0 - t * 1.15) * 0.0055
                  + sin(uv.x * 16.0 + t * 0.7) * 0.0025;
      float windY = cos(uv.x * 11.0 + t * 0.9) * 0.0022;
      suv += vec2(windX, windY) * canopyMask;

      float waterMask = smoothstep(0.46, 0.14, uv.y);
      float rippleX = sin(uv.y * 85.0 - t * 2.1 + sin(uv.x * 14.0 + t * 0.8)) * 0.0038;
      float rippleY = cos(uv.y * 65.0 - t * 1.7) * 0.0014;
      suv += vec2(rippleX, rippleY) * waterMask;

      vec3 col = texture2D(tex, clamp(suv, 0.002, 0.998)).rgb;
      float shimmer = smoothstep(0.82, 1.0, sin(uv.x * 60.0 + t * 1.6) * sin(uv.y * 90.0 - t * 2.2));
      col += vec3(0.24, 0.19, 0.10) * shimmer * waterMask * 0.25;
      return col;
    }

    // 1: RAIN (Monsoon glass droplet refraction + soft distant lightning)
    if (sceneId == 1) {
      vec3 r1 = rainLayer(uv, t * 0.72, 14.0);
      vec3 r2 = rainLayer(uv + vec2(0.37, 0.19), t * 0.95, 22.0);
      vec2 dropOffset = (r1.xy + r2.xy * 0.65) * 0.016;
      vec3 col = texture2D(tex, clamp(uv - dropOffset, 0.002, 0.998)).rgb;

      // Subtle atmospheric lightning flash every ~21 seconds
      float cycle = mod(t, 21.0);
      float flash1 = exp(-pow((cycle - 14.2) * 8.5, 2.0));
      float flash2 = exp(-pow((cycle - 14.48) * 11.0, 2.0)) * 0.6;
      float lightning = (flash1 + flash2) * smoothstep(0.25, 0.95, uv.y);
      col += vec3(0.62, 0.72, 0.86) * lightning * 0.24;
      return col;
    }

    // 2: FIREPLACE (Heat-haze distortion + flickering amber firelight pulse)
    if (sceneId == 2) {
      float dx = uv.x - 0.5;
      float dy = uv.y - 0.42;
      float hearthMask = exp(-(dx * dx * 14.0 + dy * dy * 7.5)) * smoothstep(0.18, 0.55, uv.y);
      float hazeX = (noise(vec2(uv.x * 18.0, uv.y * 12.0 - t * 3.4)) - 0.5) * 0.014;
      float hazeY = (noise(vec2(uv.x * 14.0 + 4.1, uv.y * 16.0 - t * 4.2)) - 0.5) * 0.018;
      vec2 huv = uv + vec2(hazeX, hazeY) * hearthMask;
      vec3 col = texture2D(tex, clamp(huv, 0.002, 0.998)).rgb;

      float flicker = 0.95 + 0.07 * sin(t * 6.8) + 0.05 * sin(t * 14.3) + 0.03 * cos(t * 23.0);
      float glowMask = exp(-(dx * dx * 3.5 + (uv.y - 0.36) * (uv.y - 0.36) * 4.5));
      col *= mix(1.0, flicker, glowMask * 0.85);
      col += vec3(0.18, 0.07, 0.01) * (flicker - 0.95) * glowMask * 1.8;
      return col;
    }

    // 3: COSMOS (Volumetric aurora/nebula drift over deep night sky)
    if (sceneId == 3) {
      vec3 col = texture2D(tex, uv).rgb;
      float skyMask = smoothstep(0.26, 0.72, uv.y);
      float wave1 = noise(vec2(uv.x * 3.2 + t * 0.05, uv.y * 2.5 - t * 0.03));
      float wave2 = noise(vec2(uv.x * 5.0 - t * 0.04, uv.y * 3.8 + t * 0.02));
      float aurora = smoothstep(0.45, 0.85, wave1 * 0.6 + wave2 * 0.4) * skyMask;
      vec3 auroraCol = mix(vec3(0.06, 0.22, 0.32), vec3(0.18, 0.34, 0.28), wave2);
      col += auroraCol * aurora * 0.26;
      return col;
    }

    // 4: STREAM (Directional water flow distortion + sparkling sun caustics + light shafts)
    if (sceneId == 4) {
      float streamMask = smoothstep(0.55, 0.12, uv.y) * smoothstep(0.05, 0.35, uv.x) * smoothstep(0.98, 0.65, uv.x);
      vec2 flowDir = normalize(vec2(0.55, -0.83));
      float f1 = noise(uv * 18.0 - flowDir * t * 1.45);
      float f2 = noise(uv * 28.0 - flowDir * t * 2.1 + 3.7);
      vec2 fuv = uv + vec2(f1 - 0.5, f2 - 0.5) * 0.013 * streamMask;
      vec3 col = texture2D(tex, clamp(fuv, 0.002, 0.998)).rgb;

      float caustic = pow(max(0.0, f1 * f2 * 2.1), 3.0) * streamMask;
      col += vec3(0.32, 0.28, 0.16) * caustic * 0.35;

      // Subtle sunbeams breaking from upper center canopy
      float beam = pow(max(0.0, sin((uv.x - 0.55 + (1.0 - uv.y) * 0.35) * 14.0 + t * 0.25)), 6.0);
      col += vec3(0.16, 0.14, 0.07) * beam * smoothstep(0.25, 0.95, uv.y) * 0.22;
      return col;
    }

    // 5: STUDY (Warm Edison lamp pulse + background window rain streaks)
    vec2 suv = uv;
    float winMask = smoothstep(0.56, 0.44, uv.x) * smoothstep(0.38, 0.52, uv.y);
    if (winMask > 0.01) {
      vec3 rWin = rainLayer(uv, t * 0.8, 16.0);
      suv -= rWin.xy * 0.009 * winMask;
    }
    vec3 col = texture2D(tex, clamp(suv, 0.002, 0.998)).rgb;

    float ldx = uv.x - 0.72;
    float ldy = uv.y - 0.64;
    float lampDist = exp(-(ldx * ldx * 6.0 + ldy * ldy * 5.0));
    float warmPulse = 1.0 + 0.05 * sin(t * 1.6) + 0.025 * sin(t * 4.3);
    col += vec3(0.14, 0.08, 0.02) * (warmPulse - 0.96) * lampDist * 2.2;
    return col;
  }

  void main() {
    vec2 uv = getCoverUv(vUv);
    vec3 colTo = sampleScene(uTexTo, uSceneTo, uv);
    vec3 col = colTo;
    if (uMix < 0.999) {
      vec3 colFrom = sampleScene(uTexFrom, uSceneFrom, uv);
      col = mix(colFrom, colTo, smoothstep(0.0, 1.0, uMix));
    }
    // Gentle cinematic vignette
    float dist = length(vUv - 0.5);
    col *= smoothstep(0.95, 0.38, dist) * 0.18 + 0.82;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function createSoftBokehTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export default function FocusCanvas({ scene }: { scene: FocusSceneId }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);

  const activeSceneRef = useRef<FocusSceneId>(scene);
  const transitionRef = useRef<{
    from: FocusSceneId;
    to: FocusSceneId;
    startTime: number;
  }>({
    from: scene,
    to: scene,
    startTime: -10,
  });

  // Update crossfade transition when scene prop changes
  useEffect(() => {
    if (activeSceneRef.current !== scene) {
      transitionRef.current = {
        from: activeSceneRef.current,
        to: scene,
        startTime: performance.now(),
      };
      activeSceneRef.current = scene;
    }
  }, [scene]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const getContainerSize = () => ({
      w: Math.max(container.clientWidth || window.innerWidth, 1),
      h: Math.max(container.clientHeight || window.innerHeight, 1),
    });

    const isMobile = window.innerWidth < 768;
    const initSize = getContainerSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(initSize.w, initSize.h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const threeScene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    camera.position.z = 5;

    // Fallback 1x1 texture until images finish loading
    const fallbackData = new Uint8Array([24, 24, 27, 255]);
    const placeholderTex = new THREE.DataTexture(fallbackData, 1, 1, THREE.RGBAFormat);
    placeholderTex.needsUpdate = true;

    const textures: Partial<Record<FocusSceneId, THREE.Texture>> = {};
    const loader = new THREE.TextureLoader();

    FOCUS_SCENES.forEach((meta) => {
      loader.load(
        meta.imageSrc,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          textures[meta.id] = tex;
          setLoadedCount((c) => c + 1);
        },
        undefined,
        () => {
          setLoadedCount((c) => c + 1);
        }
      );
    });

    const uniforms = {
      uTexFrom: { value: placeholderTex as THREE.Texture },
      uTexTo: { value: placeholderTex as THREE.Texture },
      uSceneFrom: { value: SCENE_INDEX[activeSceneRef.current] },
      uSceneTo: { value: SCENE_INDEX[activeSceneRef.current] },
      uMix: { value: 1.0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(initSize.w, initSize.h) },
      uTexAspect: { value: 16 / 9 },
      uMotionScale: {
        value: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 1.0,
      },
    };

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.z = -1;
    threeScene.add(bgMesh);

    // Soft atmospheric bokeh / embers / stars / steam particles overlay
    const PARTICLE_COUNT = 85;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const seeds = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2.0;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.0;
      positions[i * 3 + 2] = 0.5;
      seeds[i] = Math.random();
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const bokehTex = createSoftBokehTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.045,
      map: bokehTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color('#FFD89B'),
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    threeScene.add(particles);

    // Shooting star line for Cosmos
    const shootGeo = new THREE.BufferGeometry();
    const shootPos = new Float32Array([0, 0, 1, 0, 0, 1]);
    shootGeo.setAttribute('position', new THREE.BufferAttribute(shootPos, 3));
    const shootMat = new THREE.LineBasicMaterial({
      color: 0xfff6dc,
      transparent: true,
      opacity: 0,
    });
    const shootLine = new THREE.Line(shootGeo, shootMat);
    threeScene.add(shootLine);

    const targetMouse = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetMouse.y = -(e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const { w, h } = getContainerSize();
      const mobileNow = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 1.35 : 1.75));
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(container);
    }

    let paused = document.visibilityState === 'hidden';
    const onVisibility = () => {
      paused = document.visibilityState === 'hidden';
    };
    document.addEventListener('visibilitychange', onVisibility);

    let rafId = 0;
    const startMs = performance.now();
    let shootState = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, nextAt: 4.5 };

    const animate = (nowMs: number) => {
      rafId = requestAnimationFrame(animate);
      if (paused) return;

      const t = (nowMs - startMs) / 1000;
      uniforms.uTime.value = t;
      uniforms.uMouse.value.lerp(targetMouse, 0.04);

      const tr = transitionRef.current;
      const texFrom = textures[tr.from] ?? textures[tr.to] ?? placeholderTex;
      const texTo = textures[tr.to] ?? textures[tr.from] ?? placeholderTex;
      uniforms.uTexFrom.value = texFrom;
      uniforms.uTexTo.value = texTo;
      const activeImg = texTo.image as { width?: number; height?: number } | undefined;
      if (activeImg?.width && activeImg?.height) {
        uniforms.uTexAspect.value = activeImg.width / activeImg.height;
      }
      uniforms.uSceneFrom.value = SCENE_INDEX[tr.from];
      uniforms.uSceneTo.value = SCENE_INDEX[tr.to];

      const elapsedMix = tr.startTime < 0 ? 1 : Math.min(1, (nowMs - tr.startTime) / 800);
      uniforms.uMix.value = elapsedMix;

      // Update particle behavior per active scene
      const active = activeSceneRef.current;
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      if (active === 'calm') {
        particleMat.color.set('#FFE6AD');
        particleMat.size = 0.036;
        particleMat.opacity = 0.42;
      } else if (active === 'rain') {
        particleMat.color.set('#CFE2F3');
        particleMat.size = 0.02;
        particleMat.opacity = 0.14;
      } else if (active === 'fireplace') {
        particleMat.color.set('#FF9C47');
        particleMat.size = 0.034;
        particleMat.opacity = 0.72;
      } else if (active === 'cosmos') {
        particleMat.color.set('#F4F6FF');
        particleMat.size = 0.022;
        particleMat.opacity = 0.65;
      } else if (active === 'stream') {
        particleMat.color.set('#E6F5D6');
        particleMat.size = 0.032;
        particleMat.opacity = 0.38;
      } else {
        // study: soft steam wisps over mug + subtle warm dust
        particleMat.color.set('#FFEAD0');
        particleMat.size = 0.055;
        particleMat.opacity = 0.18;
      }

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const s = seeds[i];
        let x = arr[i * 3];
        let y = arr[i * 3 + 1];

        if (active === 'fireplace') {
          // Rising sparks from hearth center
          y += (0.0022 + s * 0.0038) * uniforms.uMotionScale.value;
          x += Math.sin(t * 2.2 + s * 20.0) * 0.0018 * uniforms.uMotionScale.value;
          if (y > 0.75 || Math.abs(x) > 0.55) {
            x = (Math.random() - 0.5) * 0.38;
            y = -0.55 + Math.random() * 0.18;
          }
        } else if (active === 'study') {
          // Delicate steam rising from left-side coffee mug (x ~ -0.5) + warm motes
          if (i < 30) {
            y += (0.0014 + s * 0.0016) * uniforms.uMotionScale.value;
            x += Math.sin(t * 1.4 + s * 15.0) * 0.0009 * uniforms.uMotionScale.value;
            if (y > 0.25 || x < -0.72 || x > -0.28) {
              x = -0.51 + (Math.random() - 0.5) * 0.12;
              y = -0.18 + Math.random() * 0.08;
            }
          } else {
            y += 0.0004 * uniforms.uMotionScale.value;
            x += Math.sin(t * 0.5 + s * 10.0) * 0.0004 * uniforms.uMotionScale.value;
            if (y > 1.0) y = -1.0;
          }
        } else if (active === 'cosmos') {
          // Gentle twinkling star drift
          x += 0.00018 * (0.4 + s) * uniforms.uMotionScale.value;
          if (x > 1.0) x = -1.0;
          if (y < -0.3) y = 0.2 + Math.random() * 0.8;
        } else {
          // Calm / Stream / Rain gentle bokeh motes
          y += (0.0006 + s * 0.0009) * uniforms.uMotionScale.value;
          x += Math.sin(t * 0.7 + s * 12.0) * 0.0006 * uniforms.uMotionScale.value;
          if (y > 1.05) {
            y = -1.05;
            x = (Math.random() - 0.5) * 2.0;
          }
        }

        arr[i * 3] = x;
        arr[i * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;

      // Shooting star animation in Cosmos
      if (active === 'cosmos') {
        if (!shootState.active && t > shootState.nextAt) {
          shootState = {
            active: true,
            x: -0.6 + Math.random() * 1.0,
            y: 0.35 + Math.random() * 0.5,
            vx: 0.028,
            vy: -0.015,
            life: 1.0,
            nextAt: t + 7 + Math.random() * 6,
          };
        }
        if (shootState.active) {
          const sAttr = shootGeo.attributes.position as THREE.BufferAttribute;
          const sa = sAttr.array as Float32Array;
          sa[0] = shootState.x;
          sa[1] = shootState.y;
          sa[3] = shootState.x - shootState.vx * 3.2;
          sa[4] = shootState.y - shootState.vy * 3.2;
          sAttr.needsUpdate = true;
          shootMat.opacity = shootState.life * 0.9;
          shootState.x += shootState.vx;
          shootState.y += shootState.vy;
          shootState.life -= 0.032;
          if (shootState.life <= 0) {
            shootState.active = false;
            shootMat.opacity = 0;
          }
        }
      } else {
        shootMat.opacity = 0;
      }

      renderer.render(threeScene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      bgGeo.dispose();
      bgMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      shootGeo.dispose();
      shootMat.dispose();
      bokehTex.dispose();
      placeholderTex.dispose();
      Object.values(textures).forEach((tx) => tx?.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeMeta = FOCUS_SCENES.find((s) => s.id === scene) ?? FOCUS_SCENES[0];

  if (webglFailed) {
    return (
      <div className="fixed inset-0 w-full h-[100dvh] z-0 overflow-hidden bg-zinc-950 pointer-events-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeMeta.imageSrc}
          alt={activeMeta.subtitle}
          className="w-full h-full object-cover transition-opacity duration-700"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-[100dvh] z-0 overflow-hidden bg-zinc-950 pointer-events-none"
    >
      {loadedCount === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80 z-10 pointer-events-none">
          <div className="px-4 py-2 rounded-full bg-zinc-900/90 border border-white/15 text-xs font-mono text-white/80">
            Loading atmospheric scene...
          </div>
        </div>
      )}
    </div>
  );
}
