'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Timer,
  Wind,
  EyeOff,
  Eye,
  RotateCcw,
  X,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import FocusCanvas from './FocusCanvas';
import {
  FOCUS_SCENES,
  DEFAULT_VOLUMES,
  type FocusSceneId,
  type SoundVolumes,
} from '@/lib/focusScenes';
import { FocusAudioEngine } from '@/lib/focusAudioEngine';

type PomoMode = 'focus' | 'short' | 'long';

const POMO_DURATIONS: Record<PomoMode, { label: string; seconds: number }> = {
  focus: { label: '25m Focus', seconds: 25 * 60 },
  short: { label: '5m Short Break', seconds: 5 * 60 },
  long: { label: '15m Long Break', seconds: 15 * 60 },
};

export default function FocusStudioClient() {
  const [activeScene, setActiveScene] = useState<FocusSceneId>('calm');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volumes, setVolumes] = useState<SoundVolumes>(DEFAULT_VOLUMES);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [hudIdle, setHudIdle] = useState(false);

  // Pomodoro state
  const [showPomo, setShowPomo] = useState(true);
  const [pomoMode, setPomoMode] = useState<PomoMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(POMO_DURATIONS.focus.seconds);
  const [pomoRunning, setPomoRunning] = useState(false);

  // Guided Breathing state (4s Inhale • 4s Hold • 4s Exhale • 4s Hold)
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathElapsedMs, setBreathElapsedMs] = useState(0);

  const engineRef = useRef<FocusAudioEngine | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new FocusAudioEngine();
    }
    return engineRef.current;
  }, []);

  // Cleanup AudioContext cleanly on route navigation away from /focus
  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setVolumes(volumes);
  }, [volumes]);

  useEffect(() => {
    engineRef.current?.setMuted(isMuted);
  }, [isMuted]);

  // Auto-Hide Idle Mode (desktop fine-pointer only): fade HUD after 6s inactivity while playing.
  // Disabled on mobile (< 768px) and coarse-pointer touch screens so touch controls stay visible.
  useEffect(() => {
    const isMobileOrTouch = () =>
      window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

    if (!isPlaying || zenMode || mixerOpen || isMobileOrTouch()) {
      setHudIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      return;
    }

    const scheduleIdle = () => {
      if (isMobileOrTouch()) {
        setHudIdle(false);
        return;
      }
      setHudIdle(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (!isMobileOrTouch()) {
          setHudIdle(true);
        }
      }, 6000);
    };

    scheduleIdle();
    window.addEventListener('pointermove', scheduleIdle, { passive: true });
    window.addEventListener('pointerdown', scheduleIdle, { passive: true });
    window.addEventListener('resize', scheduleIdle, { passive: true });

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('pointermove', scheduleIdle);
      window.removeEventListener('pointerdown', scheduleIdle);
      window.removeEventListener('resize', scheduleIdle);
    };
  }, [isPlaying, zenMode, mixerOpen]);

  // Escape exits Zen mode
  useEffect(() => {
    if (!zenMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZenMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zenMode]);

  // Pomodoro countdown
  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          getEngine().playBowlChime().catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, getEngine]);

  // Breathing 16-second loop
  useEffect(() => {
    if (!breathingOpen) return;
    const start = performance.now();
    const id = window.setInterval(() => {
      setBreathElapsedMs((performance.now() - start) % 16000);
    }, 50);
    return () => clearInterval(id);
  }, [breathingOpen]);

  const handleTogglePlay = async () => {
    const engine = getEngine();
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      engine.setVolumes(volumes);
      await engine.start();
      setIsPlaying(true);
    }
  };

  const handleSelectScene = async (sceneId: FocusSceneId) => {
    setActiveScene(sceneId);
    const nextVols: SoundVolumes = {
      calm: sceneId === 'calm' ? 0.75 : 0,
      rain: sceneId === 'rain' ? 0.75 : 0,
      fireplace: sceneId === 'fireplace' ? 0.75 : 0,
      cosmos: sceneId === 'cosmos' ? 0.75 : 0,
      stream: sceneId === 'stream' ? 0.75 : 0,
      study: sceneId === 'study' ? 0.75 : 0,
    };
    setVolumes(nextVols);

    const engine = getEngine();
    engine.setVolumes(nextVols);
    if (!isPlaying) {
      await engine.start();
      setIsPlaying(true);
    }
  };

  const handleSliderChange = async (id: FocusSceneId, val: number) => {
    const next = { ...volumes, [id]: val };
    setVolumes(next);
    const engine = getEngine();
    engine.setVolumes(next);
    if (!isPlaying && val > 0) {
      await engine.start();
      setIsPlaying(true);
    }
  };

  const switchPomoMode = (mode: PomoMode) => {
    setPomoMode(mode);
    setPomoRunning(false);
    setSecondsLeft(POMO_DURATIONS[mode].seconds);
  };

  const currentSceneMeta = FOCUS_SCENES.find((s) => s.id === activeScene) ?? FOCUS_SCENES[0];
  const activeMixCount = Object.values(volumes).filter((v) => v > 0.01).length;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const breathSec = Math.floor(breathElapsedMs / 1000);
  const phaseIdx = Math.floor(breathSec / 4);
  const phaseFrac = (breathElapsedMs % 4000) / 4000;
  const breathPhaseLabel =
    phaseIdx === 0
      ? 'Inhale'
      : phaseIdx === 1
      ? 'Hold'
      : phaseIdx === 2
      ? 'Exhale'
      : 'Hold';
  const breathCount = 4 - (breathSec % 4);
  const breathScale =
    phaseIdx === 0
      ? 0.7 + 0.45 * phaseFrac
      : phaseIdx === 1
      ? 1.15
      : phaseIdx === 2
      ? 1.15 - 0.45 * phaseFrac
      : 0.7;

  const renderMixerPopover = (positionClass: string) =>
    mixerOpen && (
      <div
        className={`${positionClass} z-50 rounded-2xl bg-zinc-950/90 backdrop-blur-xl text-white border border-white/15 shadow-2xl p-4 space-y-3`}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-2 gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
            Ambient Sound Blender
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-terracotta-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMixerOpen(false)}
              className="p-1.5 rounded-lg text-white/60 hover:text-white"
              aria-label="Close mixer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {FOCUS_SCENES.map((s) => (
            <label key={s.id} className="block space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-white">{s.name}</span>
                <span className="text-white/65">{Math.round(volumes[s.id] * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volumes[s.id]}
                onChange={(e) => handleSliderChange(s.id, Number(e.target.value))}
                className="w-full accent-terracotta-500"
              />
            </label>
          ))}
        </div>
      </div>
    );

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-zinc-950">
      {!zenMode && <Navbar />}

      <div className="relative w-full max-w-full min-h-[100dvh] flex-1 overflow-x-clip flex flex-col justify-between">
        {/* Full-bleed WebGL Living Cinemagraph Canvas (edge-to-edge fixed viewport) */}
        <FocusCanvas scene={activeScene} />

        {/* Guided Breathing Ring Overlay */}
        {breathingOpen && (
          <div className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center p-4">
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-36 h-36 sm:w-52 sm:h-52 rounded-full border-2 border-white/70 bg-zinc-950/35 backdrop-blur-md flex flex-col items-center justify-center shadow-2xl transition-transform duration-75"
                style={{ transform: `scale(${breathScale.toFixed(3)})` }}
              >
                <span className="font-mono text-xs uppercase tracking-widest font-bold text-white/90">
                  {breathPhaseLabel}
                </span>
                <span className="font-serif italic text-3xl sm:text-4xl font-bold mt-0.5 text-white">
                  {breathCount}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-mono backdrop-blur-md bg-zinc-950/55 text-white/90 border border-white/15">
                4s Inhale • 4s Hold • 4s Exhale • 4s Hold
              </span>
            </div>
          </div>
        )}

        {/* Zen Mode Restore Pill */}
        {zenMode ? (
          <button
            type="button"
            onClick={() => setZenMode(false)}
            className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 min-h-[44px] py-2 rounded-full bg-zinc-950/80 hover:bg-zinc-900 text-white border border-white/25 backdrop-blur-xl text-xs font-mono font-semibold shadow-2xl transition-all"
          >
            <Eye className="w-4 h-4 text-terracotta-500" />
            <span>Show Controls</span>
          </button>
        ) : (
          <>
            {/* MOBILE-FIRST HUD (< 768px): Always visible by default unless user enters Zen Mode */}
            <div className="md:hidden fixed inset-0 z-20 pointer-events-none flex flex-col justify-between overflow-x-clip">
              {/* Top Overlay (pt-16 px-4) */}
              <div className="pt-16 px-4 w-full max-w-full pointer-events-auto">
                <div className="rounded-2xl bg-zinc-950/60 backdrop-blur-xl text-white border border-white/15 shadow-2xl px-3 py-2.5 flex items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <h1 className="text-sm font-extrabold text-white truncate leading-tight">
                      {currentSceneMeta.name}
                    </h1>
                    <p className="font-serif italic text-xs text-parchment-200 truncate leading-tight mt-0.5">
                      {currentSceneMeta.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause Audio' : 'Play Audio'}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-mono font-bold transition-colors shadow-sm ${
                        isPlaying
                          ? 'bg-[#3A5A40] text-white hover:bg-[#2C4430]'
                          : 'bg-[#C85A32] text-white hover:bg-[#A94723]'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" />
                      ) : (
                        <Play className="w-4 h-4 shrink-0" />
                      )}
                      <span>{isPlaying ? 'Pause' : 'Play Audio'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMixerOpen((o) => !o)}
                      aria-label="Toggle Sound Mixer"
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                        mixerOpen
                          ? 'bg-terracotta-600 text-white border-terracotta-500'
                          : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                      }`}
                    >
                      <SlidersHorizontal className="w-4 h-4 shrink-0" />
                      <span>Mixer</span>
                      {activeMixCount > 1 && (
                        <span className="px-1.5 rounded-full bg-[#3A5A40] text-white text-[10px]">
                          {activeMixCount}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {renderMixerPopover('fixed top-[8.25rem] inset-x-4')}
              </div>

              {/* Bottom Dock (bottom-4 inset-x-3) */}
              <div className="fixed bottom-4 inset-x-3 z-20 pointer-events-auto flex flex-col gap-2 max-w-full min-w-0">
                {/* 6 Scene Cards Horizontal Touch Carousel */}
                <div className="flex overflow-x-auto no-scrollbar gap-2.5 snap-x snap-mandatory py-0.5 max-w-full">
                  {FOCUS_SCENES.map((s) => {
                    const selected = activeScene === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectScene(s.id)}
                        className={`snap-start shrink-0 rounded-2xl p-1.5 border backdrop-blur-xl transition-all ${
                          selected
                            ? 'bg-zinc-950/80 text-white border-white/45 ring-2 ring-terracotta-500 shadow-lg'
                            : 'bg-zinc-950/55 text-white/85 border-white/15 hover:border-white/30'
                        }`}
                      >
                        <div className="w-16 h-11 rounded-xl overflow-hidden bg-zinc-900 border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={s.imageSrc}
                            alt={s.name}
                            className="w-full h-full object-cover"
                            loading="eager"
                          />
                        </div>
                        <div className="w-16 text-[11px] font-bold leading-tight text-center truncate mt-1">
                          {s.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Single-Row Pomodoro & Tools Pill Bar */}
                <div className="w-full max-w-full flex items-center justify-between gap-1 flex-nowrap rounded-2xl bg-zinc-950/65 backdrop-blur-xl text-white border border-white/15 shadow-2xl px-2 py-1.5">
                  <span className="font-mono text-xs font-extrabold tabular-nums tracking-tight text-white shrink-0 pl-0.5">
                    {mins}:{secs}
                  </span>

                  <button
                    type="button"
                    onClick={() => setPomoRunning((r) => !r)}
                    className="min-h-[36px] px-2 rounded-xl bg-terracotta-600 hover:bg-terracotta-500 text-white text-[10px] font-mono font-bold transition-colors shrink-0"
                  >
                    {pomoRunning ? 'Pause' : 'Start'}
                  </button>

                  <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-0.5 shrink-0">
                    {(Object.keys(POMO_DURATIONS) as PomoMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => switchPomoMode(m)}
                        className={`min-h-[30px] px-1.5 rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                          pomoMode === m
                            ? 'bg-[#3A5A40] text-white'
                            : 'text-white/75 hover:bg-white/10'
                        }`}
                      >
                        {m === 'focus' ? '25m' : m === 'short' ? '5m' : '15m'}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setBreathingOpen((b) => !b)}
                    aria-label="Toggle Breathing Ring"
                    title="Breathing Ring"
                    className={`inline-flex items-center justify-center gap-1 min-h-[36px] px-2 rounded-xl text-[10px] font-mono font-semibold border transition-colors shrink-0 ${
                      breathingOpen
                        ? 'bg-[#3A5A40] text-white border-[#4A6B50]'
                        : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/15'
                    }`}
                  >
                    <Wind className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden min-[400px]:inline">Breath</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMixerOpen(false);
                      setZenMode(true);
                    }}
                    className="inline-flex items-center justify-center gap-1 min-h-[36px] px-2 rounded-xl text-[10px] font-mono font-semibold bg-white/10 text-white border border-white/15 hover:bg-white/20 transition-colors shrink-0"
                  >
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>Hide UI</span>
                  </button>
                </div>
              </div>
            </div>

            {/* DESKTOP HUD (>= 768px): Preserved desktop experience with 6s inactivity fade */}
            <div
              className={`hidden md:flex relative z-20 flex-1 w-full max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-5 flex-col justify-between gap-4 transition-opacity duration-700 ${
                hudIdle ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-none'
              }`}
            >
              {/* Top Cinema Glass Scene Selector & Mixer Bar */}
              <div
                className={`w-full flex flex-col lg:flex-row lg:items-start justify-between gap-3 ${
                  hudIdle ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
              >
                <div className="rounded-3xl bg-zinc-950/45 backdrop-blur-xl text-white border border-white/15 shadow-2xl p-4 max-w-full lg:max-w-4xl min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-terracotta-500 block">
                        Focus &amp; Ambience Studio • WebGL + Web Audio
                      </span>
                      <h1 className="text-base font-extrabold text-white truncate">
                        {currentSceneMeta.name} —{' '}
                        <span className="font-serif italic font-normal text-parchment-200">
                          {currentSceneMeta.subtitle}
                        </span>
                      </h1>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-colors shadow-sm ${
                          isPlaying
                            ? 'bg-[#3A5A40] text-white hover:bg-[#2C4430]'
                            : 'bg-[#C85A32] text-white hover:bg-[#A94723]'
                        }`}
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMuted((m) => !m)}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4 text-terracotta-500" />
                        ) : (
                          <Volume2 className="w-4 h-4 text-emerald-400" />
                        )}
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setMixerOpen((o) => !o)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors ${
                            mixerOpen
                              ? 'bg-terracotta-600 text-white border-terracotta-500'
                              : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                          }`}
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Sound Mixer</span>
                          {activeMixCount > 1 && (
                            <span className="px-1.5 rounded-full bg-[#3A5A40] text-white text-[10px]">
                              {activeMixCount}
                            </span>
                          )}
                        </button>

                        {renderMixerPopover('absolute right-0 top-11 w-72')}
                      </div>
                    </div>
                  </div>

                  {/* 6 Photorealistic Scene Cards */}
                  <div className="grid grid-cols-6 gap-2 pb-0.5">
                    {FOCUS_SCENES.map((s) => {
                      const selected = activeScene === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSelectScene(s.id)}
                          className={`text-left p-1.5 rounded-2xl border transition-all ${
                            selected
                              ? 'bg-white/20 text-white border-white/40 ring-2 ring-terracotta-500 shadow-lg'
                              : 'bg-zinc-900/50 text-white/85 border-white/10 hover:border-white/30 hover:bg-zinc-900/75'
                          }`}
                        >
                          <div className="relative w-full h-11 rounded-xl overflow-hidden mb-1.5 bg-zinc-900 border border-white/10">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={s.imageSrc}
                              alt={s.name}
                              className="w-full h-full object-cover"
                              loading="eager"
                            />
                          </div>
                          <div className="px-0.5">
                            <div className="text-xs font-bold leading-tight truncate">{s.name}</div>
                            <div className="text-[10px] font-mono text-white/65 truncate">
                              {s.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Cinema Glass Focus Utilities HUD */}
              <div
                className={`w-full flex flex-row items-end justify-between gap-3 ${
                  hudIdle ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
              >
                {/* Pomodoro Timer Card */}
                {showPomo && (
                  <div className="rounded-3xl bg-zinc-950/45 backdrop-blur-xl text-white border border-white/15 shadow-2xl p-4 w-auto min-w-[340px] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-white/90">
                        <Timer className="w-3.5 h-3.5 text-terracotta-500" />
                        <span>Pomodoro</span>
                      </div>
                      <div className="flex gap-1">
                        {(Object.keys(POMO_DURATIONS) as PomoMode[]).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => switchPomoMode(m)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-mono font-semibold border transition-colors ${
                              pomoMode === m
                                ? 'bg-[#3A5A40] text-white border-[#4A6B50]'
                                : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/20'
                            }`}
                          >
                            {m === 'focus' ? '25m' : m === 'short' ? '5m' : '15m'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="font-mono text-3xl font-extrabold tracking-tight text-white">
                        {mins}:{secs}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPomoRunning((r) => !r)}
                          className="px-3.5 py-2 rounded-xl bg-terracotta-600 hover:bg-terracotta-500 text-white text-xs font-mono font-bold transition-colors"
                        >
                          {pomoRunning ? 'Pause' : 'Start'}
                        </button>
                        <button
                          type="button"
                          onClick={() => switchPomoMode(pomoMode)}
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                          aria-label="Reset timer"
                          title="Reset"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* HUD Quick Toggles */}
                <div className="flex flex-wrap items-center gap-2 self-end rounded-2xl bg-zinc-950/45 backdrop-blur-xl text-white border border-white/15 shadow-2xl p-2">
                  <button
                    type="button"
                    onClick={() => setShowPomo((s) => !s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold transition-colors ${
                      showPomo
                        ? 'bg-white/20 text-white border border-white/25'
                        : 'bg-white/5 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>Timer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBreathingOpen((b) => !b)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold transition-colors ${
                      breathingOpen
                        ? 'bg-[#3A5A40] text-white border border-[#4A6B50]'
                        : 'bg-white/5 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    <Wind className="w-3.5 h-3.5" />
                    <span>Breathing Ring</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMixerOpen(false);
                      setZenMode(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-terracotta-600/80 text-white border border-terracotta-500/50 hover:bg-terracotta-600 transition-colors"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide Controls</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
