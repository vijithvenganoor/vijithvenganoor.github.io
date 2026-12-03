'use client';

import React, { useEffect, useRef } from 'react';
import type { FocusSceneId } from '@/lib/focusScenes';

interface FocusCanvasProps {
  scene: FocusSceneId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  life: number;
  maxLife: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

export default function FocusCanvas({ scene }: FocusCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<FocusSceneId>(scene);

  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Pre-seeded particles & stars
    const leaves: Particle[] = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.0004 + Math.random() * 0.0008,
      vy: 0.0005 + Math.random() * 0.0009,
      size: 4 + Math.random() * 6,
      alpha: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 1,
    }));

    const motes: Particle[] = Array.from({ length: 45 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0003,
      vy: -0.0002 - Math.random() * 0.0004,
      size: 1.5 + Math.random() * 3,
      alpha: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 1,
    }));

    const raindrops: Particle[] = Array.from({ length: 170 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.003 - Math.random() * 0.002,
      vy: 0.014 + Math.random() * 0.015,
      size: 10 + Math.random() * 20,
      alpha: 0.15 + Math.random() * 0.35,
      phase: Math.random(),
      life: 0,
      maxLife: 1,
    }));

    const ripples: Ripple[] = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: 0.65 + Math.random() * 0.32,
      r: Math.random() * 45,
      maxR: 28 + Math.random() * 45,
      alpha: Math.random() * 0.5,
    }));

    const embers: Particle[] = Array.from({ length: 75 }, () => ({
      x: 0.35 + Math.random() * 0.3,
      y: 0.65 + Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.0012,
      vy: -0.0018 - Math.random() * 0.0028,
      size: 1.5 + Math.random() * 3.2,
      alpha: 0.5 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      life: Math.random(),
      maxLife: 1,
    }));

    const stars: Particle[] = Array.from({ length: 150 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0,
      vy: 0,
      size: 0.7 + Math.random() * 2.1,
      alpha: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 1,
    }));

    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let lastShootingStar = 0;

    // 1. CALM: Swaying Willow Breeze
    const drawCalm = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#FAF7F2');
      grad.addColorStop(0.55, '#EEF2EA');
      grad.addColorStop(1, '#DCE3D8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Warm watercolor sun halo
      const sunX = width * 0.74;
      const sunY = height * 0.28;
      const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(width, height) * 0.42);
      halo.addColorStop(0, 'rgba(255, 232, 188, 0.72)');
      halo.addColorStop(0.45, 'rgba(200, 90, 50, 0.12)');
      halo.addColorStop(1, 'rgba(250, 247, 242, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // Watercolor rolling sage hills at bottom
      ctx.fillStyle = 'rgba(184, 199, 178, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.82);
      ctx.quadraticCurveTo(width * 0.3, height * 0.74, width * 0.65, height * 0.81);
      ctx.quadraticCurveTo(width * 0.85, height * 0.85, width, height * 0.78);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Swaying weeping willow strands from top
      const strandCount = Math.max(14, Math.floor(width / 55));
      for (let i = 0; i < strandCount; i++) {
        const baseX = (i / (strandCount - 1)) * width * 0.95 + width * 0.025;
        const len = height * (0.42 + ((i * 37) % 10) * 0.042);
        const sway = Math.sin(t * 0.9 + i * 0.6) * 28 + Math.sin(t * 0.45 + i) * 14;

        ctx.strokeStyle = i % 3 === 0 ? 'rgba(58, 90, 64, 0.36)' : 'rgba(74, 107, 80, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX, -10);
        ctx.quadraticCurveTo(baseX + sway * 0.45, len * 0.5, baseX + sway, len);
        ctx.stroke();

        // Leaves along each strand
        const leafSteps = 10;
        for (let k = 1; k <= leafSteps; k++) {
          const p = k / leafSteps;
          const inv = 1 - p;
          const lx = inv * inv * baseX + 2 * inv * p * (baseX + sway * 0.45) + p * p * (baseX + sway);
          const ly = inv * inv * -10 + 2 * inv * p * (len * 0.5) + p * p * len;
          const leafAngle = Math.sin(t * 1.2 + i + k * 0.4) * 0.35 + (k % 2 === 0 ? 0.5 : -0.5);

          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(leafAngle);
          ctx.fillStyle = k % 2 === 0 ? 'rgba(58, 90, 64, 0.42)' : 'rgba(116, 145, 108, 0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 6, 3.5, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Drifting leaves & golden motes
      leaves.forEach((l) => {
        l.x += l.vx + Math.sin(t + l.phase) * 0.0004;
        l.y += l.vy;
        if (l.y > 1.05 || l.x > 1.08) {
          l.x = Math.random() * 0.8;
          l.y = -0.05;
        }
        ctx.save();
        ctx.translate(l.x * width, l.y * height);
        ctx.rotate(t * 0.8 + l.phase);
        ctx.fillStyle = `rgba(58, 90, 64, ${l.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size * 0.45, l.size * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.05) m.y = 1.05;
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;
        const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + m.phase));
        ctx.fillStyle = `rgba(218, 158, 72, ${m.alpha * glow})`;
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // 2. RAIN: Monsoon Window & Ripples
    const drawRain = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#1E2A33');
      grad.addColorStop(0.55, '#2C3E4C');
      grad.addColorStop(1, '#364B59');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Misty atmospheric bands
      const mist = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.45, width * 0.6);
      mist.addColorStop(0, 'rgba(220, 227, 216, 0.14)');
      mist.addColorStop(1, 'rgba(30, 42, 51, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, width, height);

      // Diagonal rainfall
      ctx.lineCap = 'round';
      raindrops.forEach((r) => {
        r.x += r.vx;
        r.y += r.vy;
        if (r.y > 1.05) {
          r.y = -0.05;
          r.x = Math.random() * 1.15;
        }
        if (r.x < -0.05) r.x = 1.05;

        const px = r.x * width;
        const py = r.y * height;
        ctx.strokeStyle = `rgba(226, 236, 244, ${r.alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + r.vx * 900, py + r.size);
        ctx.stroke();
      });

      // Lower water surface tint
      ctx.fillStyle = 'rgba(20, 31, 39, 0.42)';
      ctx.fillRect(0, height * 0.64, width, height * 0.36);

      // Concentric water ripples
      ripples.forEach((rp) => {
        rp.r += 0.45;
        rp.alpha -= 0.0055;
        if (rp.r >= rp.maxR || rp.alpha <= 0) {
          rp.x = Math.random();
          rp.y = 0.66 + Math.random() * 0.3;
          rp.r = 2;
          rp.maxR = 26 + Math.random() * 44;
          rp.alpha = 0.42 + Math.random() * 0.25;
        }
        ctx.strokeStyle = `rgba(216, 232, 240, ${rp.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(rp.x * width, rp.y * height, rp.r, rp.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Subtle lightning sheen on rare beat
      if (Math.sin(t * 0.31) > 0.996) {
        ctx.fillStyle = 'rgba(250, 247, 242, 0.08)';
        ctx.fillRect(0, 0, width, height);
      }
    };

    // 3. FIREPLACE: Chimney Hearth
    const drawFireplace = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#120D0B');
      grad.addColorStop(0.65, '#1D1411');
      grad.addColorStop(1, '#261812');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const baseH = height * 0.78;
      const flicker = Math.sin(t * 7.5) * 14 + Math.cos(t * 13) * 8;

      // Ambient hearth glow
      const glow = ctx.createRadialGradient(cx, baseH - 60, 20, cx, baseH - 60, Math.max(width, height) * 0.55);
      glow.addColorStop(0, 'rgba(235, 118, 52, 0.45)');
      glow.addColorStop(0.4, 'rgba(200, 90, 50, 0.16)');
      glow.addColorStop(1, 'rgba(18, 13, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Subtle brick chimney arch silhouette
      ctx.strokeStyle = 'rgba(232, 223, 209, 0.08)';
      ctx.lineWidth = 2;
      const archW = Math.min(440, width * 0.72);
      const archH = Math.min(340, height * 0.56);
      ctx.beginPath();
      ctx.roundRect(cx - archW / 2, baseH - archH + 20, archW, archH, [archW * 0.35, archW * 0.35, 12, 12]);
      ctx.stroke();

      // Glowing charred logs
      ctx.fillStyle = '#2C1B14';
      ctx.beginPath();
      ctx.roundRect(cx - 110, baseH - 28, 220, 30, 14);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, baseH - 22);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#382219';
      ctx.beginPath();
      ctx.roundRect(-95, -14, 190, 26, 12);
      ctx.fill();
      ctx.restore();

      // Layered flames (outer terracotta, mid amber, inner gold)
      const drawFlameLayer = (w: number, h: number, color: string, speed: number, offset: number) => {
        ctx.fillStyle = color;
        for (let i = -2; i <= 2; i++) {
          const fx = cx + i * (w * 0.22) + Math.sin(t * speed + i + offset) * 10;
          const fh = h * (0.78 + 0.22 * Math.sin(t * (speed + 1.5) + i * 2)) + flicker * 0.5;
          ctx.beginPath();
          ctx.moveTo(fx - w * 0.28, baseH - 18);
          ctx.quadraticCurveTo(fx - w * 0.25, baseH - fh * 0.55, fx + Math.sin(t * 5 + i) * 10, baseH - fh);
          ctx.quadraticCurveTo(fx + w * 0.25, baseH - fh * 0.55, fx + w * 0.28, baseH - 18);
          ctx.closePath();
          ctx.fill();
        }
      };

      drawFlameLayer(180, 210, 'rgba(200, 90, 50, 0.72)', 4.2, 0);
      drawFlameLayer(135, 165, 'rgba(235, 138, 52, 0.78)', 5.6, 1.5);
      drawFlameLayer(90, 110, 'rgba(255, 214, 120, 0.85)', 7.0, 3.1);

      // Rising glowing embers
      embers.forEach((e) => {
        e.x += e.vx + Math.sin(t * 2.5 + e.phase) * 0.0005;
        e.y += e.vy;
        e.life += 0.008;
        if (e.y < 0.12 || e.life > 1) {
          e.x = 0.4 + Math.random() * 0.2;
          e.y = 0.74 + Math.random() * 0.06;
          e.life = 0;
        }
        const fade = (1 - e.life) * e.alpha;
        ctx.fillStyle = `rgba(255, 178, 92, ${fade})`;
        ctx.beginPath();
        ctx.arc(e.x * width, e.y * height, e.size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // 4. COSMOS: Midnight Starlight
    const drawCosmos = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#090D1A');
      grad.addColorStop(0.55, '#11182F');
      grad.addColorStop(1, '#19223E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle nebula wash
      const neb = ctx.createRadialGradient(width * 0.35, height * 0.35, 20, width * 0.35, height * 0.35, width * 0.55);
      neb.addColorStop(0, 'rgba(74, 107, 130, 0.16)');
      neb.addColorStop(0.6, 'rgba(200, 90, 50, 0.06)');
      neb.addColorStop(1, 'rgba(9, 13, 26, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, width, height);

      // Constellation lines connecting subset of stars
      ctx.strokeStyle = 'rgba(232, 223, 209, 0.12)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 18; i++) {
        const a = stars[i];
        const b = stars[(i + 1) % 18];
        const dist = Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
        if (dist < 240) {
          ctx.beginPath();
          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);
          ctx.stroke();
        }
      }

      // Twinkling stars
      stars.forEach((s) => {
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + s.phase));
        ctx.fillStyle = `rgba(250, 247, 242, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Occasional shooting star
      if (!shootingStar && t - lastShootingStar > 5.5) {
        lastShootingStar = t;
        shootingStar = {
          x: width * (0.2 + Math.random() * 0.6),
          y: height * (0.08 + Math.random() * 0.25),
          vx: 11,
          vy: 5.5,
          life: 1,
        };
      }
      if (shootingStar) {
        ctx.strokeStyle = `rgba(255, 244, 214, ${shootingStar.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 7, shootingStar.y - shootingStar.vy * 7);
        ctx.stroke();
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.025;
        if (shootingStar.life <= 0) shootingStar = null;
      }
    };

    // 5. STREAM: Forest Brook
    const drawStream = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#E8EFE5');
      grad.addColorStop(0.5, '#CFE0D5');
      grad.addColorStop(1, '#9EBCAF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Smooth submerged river stones
      for (let i = 0; i < 12; i++) {
        const sx = ((i * 173) % 100) / 100 * width;
        const sy = ((i * 97) % 100) / 100 * height;
        const rx = 28 + (i % 4) * 14;
        const ry = 18 + (i % 3) * 9;
        ctx.fillStyle = 'rgba(44, 62, 76, 0.12)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, (i % 5) * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing water current ribbons & sunlit caustics
      for (let row = 0; row < 16; row++) {
        const baseY = (row / 15) * height;
        ctx.strokeStyle = row % 2 === 0 ? 'rgba(250, 247, 242, 0.42)' : 'rgba(58, 90, 64, 0.16)';
        ctx.lineWidth = row % 3 === 0 ? 2.4 : 1.4;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const wave =
            Math.sin(x * 0.012 - t * 1.7 + row) * 14 +
            Math.cos(x * 0.025 - t * 1.1 + row * 0.7) * 7;
          if (x === 0) ctx.moveTo(x, baseY + wave);
          else ctx.lineTo(x, baseY + wave);
        }
        ctx.stroke();
      }

      // Drifting sage/terracotta leaves floating downstream
      leaves.slice(0, 18).forEach((l, idx) => {
        l.x += 0.0012 + (idx % 3) * 0.0003;
        l.y += Math.sin(t + l.phase) * 0.0004;
        if (l.x > 1.08) {
          l.x = -0.05;
          l.y = Math.random();
        }
        ctx.save();
        ctx.translate(l.x * width, l.y * height);
        ctx.rotate(Math.sin(t * 0.8 + l.phase) * 0.4);
        ctx.fillStyle = idx % 3 === 0 ? 'rgba(200, 90, 50, 0.58)' : 'rgba(58, 90, 64, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size * 0.55, l.size * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    };

    // 6. STUDY: Late-Night Desk + Rain Outside Window
    const drawStudy = (t: number) => {
      ctx.fillStyle = '#141210';
      ctx.fillRect(0, 0, width, height);

      // Night window pane on left-center
      const winW = Math.min(460, width * 0.56);
      const winH = Math.min(380, height * 0.54);
      const winX = width * 0.14;
      const winY = height * 0.14;

      const winGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      winGrad.addColorStop(0, '#16202B');
      winGrad.addColorStop(1, '#263645');
      ctx.fillStyle = winGrad;
      ctx.fillRect(winX, winY, winW, winH);

      // Rain inside window clip
      ctx.save();
      ctx.beginPath();
      ctx.rect(winX, winY, winW, winH);
      ctx.clip();
      raindrops.slice(0, 75).forEach((r) => {
        r.x += r.vx;
        r.y += r.vy;
        if (r.y > 1.05) {
          r.y = -0.05;
          r.x = Math.random();
        }
        if (r.x < -0.05) r.x = 1.05;
        const px = winX + r.x * winW;
        const py = winY + r.y * winH;
        ctx.strokeStyle = `rgba(210, 228, 242, ${r.alpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 3, py + r.size * 0.8);
        ctx.stroke();
      });
      ctx.restore();

      // Window mullions
      ctx.strokeStyle = '#2A2420';
      ctx.lineWidth = 8;
      ctx.strokeRect(winX, winY, winW, winH);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(winX + winW / 2, winY);
      ctx.lineTo(winX + winW / 2, winY + winH);
      ctx.moveTo(winX, winY + winH / 2);
      ctx.lineTo(winX + winW, winY + winH / 2);
      ctx.stroke();

      // Warm desk lamp cone on right
      const lampX = width * 0.74;
      const lampY = height * 0.34;
      const lampGlow = ctx.createRadialGradient(lampX, lampY + 70, 15, lampX, lampY + 120, Math.max(width, height) * 0.45);
      lampGlow.addColorStop(0, 'rgba(255, 206, 130, 0.46)');
      lampGlow.addColorStop(0.45, 'rgba(200, 90, 50, 0.16)');
      lampGlow.addColorStop(1, 'rgba(20, 18, 16, 0)');
      ctx.fillStyle = lampGlow;
      ctx.fillRect(0, 0, width, height);

      // Desk surface
      ctx.fillStyle = '#241B15';
      ctx.fillRect(0, height * 0.76, width, height * 0.24);

      // Lamp shade silhouette
      ctx.fillStyle = '#C85A32';
      ctx.beginPath();
      ctx.moveTo(lampX - 28, lampY - 24);
      ctx.lineTo(lampX + 28, lampY - 24);
      ctx.lineTo(lampX + 46, lampY + 12);
      ctx.lineTo(lampX - 46, lampY + 12);
      ctx.closePath();
      ctx.fill();

      // Rising warm dust / coffee steam motes near lamp
      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < 0.25) m.y = 0.76;
        if (m.x < 0.45) m.x = 0.92;
        if (m.x > 0.95) m.x = 0.5;
        const glow = 0.4 + 0.6 * Math.sin(t * 1.4 + m.phase);
        ctx.fillStyle = `rgba(255, 218, 160, ${m.alpha * 0.7 * Math.abs(glow)})`;
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const startTime = performance.now();
    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      const active = sceneRef.current;

      if (active === 'calm') drawCalm(t);
      else if (active === 'rain') drawRain(t);
      else if (active === 'fireplace') drawFireplace(t);
      else if (active === 'cosmos') drawCosmos(t);
      else if (active === 'stream') drawStream(t);
      else drawStudy(t);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" aria-hidden="true" />;
}
