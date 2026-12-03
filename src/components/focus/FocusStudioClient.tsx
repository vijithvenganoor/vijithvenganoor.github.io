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

  // Pomodoro state
  const [showPomo, setShowPomo] = useState(true);
  const [pomoMode, setPomoMode] = useState<PomoMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(POMO_DURATIONS.focus.seconds);
  const [pomoRunning, setPomoRunning] = useState(false);

  // Guided Breathing state (4s Inhale • 4s Hold • 4s Exhale • 4s Hold)
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathElapsedMs, setBreathElapsedMs] = useState(0);

  const engineRef = useRef<FocusAudioEngine | null>(null);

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

  // Sync volumes & mute to audio engine
  useEffect(() => {
    engineRef.current?.setVolumes(volumes);
  }, [volumes]);

  useEffect(() => {
    engineRef.current?.setMuted(isMuted);
  }, [isMuted]);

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

  // Compute breathing phase + ring scale (0.65 -> 1.15)
  const breathSec = Math.floor(breathElapsedMs / 1000);
  const phaseIdx = Math.floor(breathSec / 4); // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold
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

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      {!zenMode && <Navbar />}

      <div
        className={
          zenMode
            ? 'fixed inset-0 z-[60] w-full h-[100dvh] overflow-hidden'
            : 'relative w-full max-w-full min-h-[calc(100dvh-3.5rem)] mt-14 md:mt-0 md:min-h-[100dvh] flex-1 overflow-hidden flex flex-col justify-between'
        }
      >
        {/* Full-bleed HTML5 Canvas Scene */}
        <div className="absolute inset-0 z-0">
          <FocusCanvas scene={activeScene} />
        </div>

        {/* Guided Breathing Ring Overlay */}
        {breathingOpen && (
          <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center p-4">
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-40 h-40 sm:w-52 sm:h-52 rounded-full border-2 border-[#FAF7F2]/80 bg-[#FAF7F2]/15 backdrop-blur-md flex flex-col items-center justify-center shadow-2xl transition-transform duration-75"
                style={{ transform: `scale(${breathScale.toFixed(3)})` }}
              >
                <span
                  className={`font-mono text-xs uppercase tracking-widest font-bold ${
                    currentSceneMeta.isDark ? 'text-[#FAF7F2]' : 'text-[#18181B]'
                  }`}
                >
                  {breathPhaseLabel}
                </span>
                <span
                  className={`font-serif italic text-3xl sm:text-4xl font-bold mt-0.5 ${
                    currentSceneMeta.isDark ? 'text-[#FAF7F2]' : 'text-[#18181B]'
                  }`}
                >
                  {breathCount}
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-mono backdrop-blur-md ${
                  currentSceneMeta.isDark
                    ? 'bg-[#18181B]/65 text-[#FAF7F2]/90 border border-white/15'
                    : 'bg-[#FAF7F2]/85 text-[#18181B] border border-parchment-300'
                }`}
              >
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
            className="fixed bottom-5 right-5 z-[70] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#18181B]/75 hover:bg-[#18181B] text-[#FAF7F2] border border-white/20 backdrop-blur-md text-xs font-mono font-semibold shadow-xl transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Show Controls</span>
          </button>
        ) : (
          <div className="relative z-20 flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 md:pt-24 pb-5 flex flex-col justify-between gap-4 pointer-events-none">
            {/* Top Floating Scene Selector & Mixer Bar */}
            <div className="w-full flex flex-col lg:flex-row lg:items-start justify-between gap-3 pointer-events-auto">
              {/* Scene Selector Card */}
              <div className="rounded-3xl bg-[#FAF7F2]/88 backdrop-blur-md border border-parchment-300/90 shadow-watercolor p-3 sm:p-4 max-w-full lg:max-w-3xl min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-sage-700 block">
                      Focus &amp; Ambience Studio • 100% Web Audio
                    </span>
                    <h1 className="text-sm sm:text-base font-extrabold text-charcoal-900">
                      {currentSceneMeta.name} —{' '}
                      <span className="font-serif italic font-normal text-terracotta-600">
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
                          ? 'bg-sage-700 text-parchment-50 hover:bg-sage-800'
                          : 'bg-charcoal-900 text-parchment-50 hover:bg-terracotta-600'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      className="p-2 rounded-full bg-parchment-200/90 hover:bg-parchment-300 text-charcoal-800 border border-parchment-300 transition-colors"
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-terracotta-600" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-sage-700" />
                      )}
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setMixerOpen((o) => !o)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors ${
                          mixerOpen
                            ? 'bg-terracotta-600 text-parchment-50 border-terracotta-600'
                            : 'bg-parchment-100 text-charcoal-800 border-parchment-300 hover:border-terracotta-500'
                        }`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Sound Mixer</span>
                        {activeMixCount > 1 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-sage-700 text-white text-[10px]">
                            {activeMixCount}
                          </span>
                        )}
                      </button>

                      {/* Sound Mixer Popover */}
                      {mixerOpen && (
                        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-36 sm:top-11 z-50 sm:w-72 rounded-2xl bg-[#FAF7F2]/95 backdrop-blur-xl border border-parchment-300 shadow-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between border-b border-parchment-300 pb-2">
                            <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-800">
                              Ambient Sound Blender
                            </span>
                            <button
                              type="button"
                              onClick={() => setMixerOpen(false)}
                              className="p-1 rounded-lg text-charcoal-500 hover:text-charcoal-900"
                              aria-label="Close mixer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            {FOCUS_SCENES.map((s) => (
                              <label key={s.id} className="block space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-mono">
                                  <span className="font-semibold text-charcoal-800">{s.name}</span>
                                  <span className="text-charcoal-500">
                                    {Math.round(volumes[s.id] * 100)}%
                                  </span>
                                </div>
                                <input
                                  type="range"
                                  min={0}
                                  max={1}
                                  step={0.05}
                                  value={volumes[s.id]}
                                  onChange={(e) => handleSliderChange(s.id, Number(e.target.value))}
                                  className="w-full accent-terracotta-600"
                                />
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 6 Curated Scenes Horizontal Strip / Grid */}
                <div className="flex overflow-x-auto no-scrollbar md:grid md:grid-cols-6 gap-2 pb-0.5">
                  {FOCUS_SCENES.map((s) => {
                    const selected = activeScene === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectScene(s.id)}
                        className={`shrink-0 w-28 md:w-auto text-left p-2 rounded-2xl border transition-all ${
                          selected
                            ? 'bg-charcoal-900 text-parchment-50 border-charcoal-900 shadow-md'
                            : 'bg-parchment-50/90 text-charcoal-800 border-parchment-300 hover:border-terracotta-500/70'
                        }`}
                      >
                        <div className={`h-5 w-full rounded-lg bg-gradient-to-r ${s.swatch} mb-1.5 border border-black/10`} />
                        <div className="text-xs font-bold leading-tight truncate">{s.name}</div>
                        <div
                          className={`text-[10px] font-mono truncate ${
                            selected ? 'text-parchment-300' : 'text-charcoal-500'
                          }`}
                        >
                          {s.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Floating Focus Utilities HUD */}
            <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-3 pointer-events-auto">
              {/* Pomodoro Timer Card */}
              {showPomo && (
                <div className="rounded-3xl bg-[#FAF7F2]/90 backdrop-blur-md border border-parchment-300/90 shadow-watercolor p-3.5 sm:p-4 w-full md:w-auto md:min-w-[340px] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-800">
                      <Timer className="w-3.5 h-3.5 text-terracotta-600" />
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
                              ? 'bg-sage-700 text-parchment-50 border-sage-700'
                              : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                          }`}
                        >
                          {m === 'focus' ? '25m' : m === 'short' ? '5m' : '15m'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="font-mono text-3xl font-extrabold tracking-tight text-charcoal-900">
                      {mins}:{secs}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPomoRunning((r) => !r)}
                        className="px-3.5 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 text-xs font-mono font-bold transition-colors"
                      >
                        {pomoRunning ? 'Pause' : 'Start'}
                      </button>
                      <button
                        type="button"
                        onClick={() => switchPomoMode(pomoMode)}
                        className="p-2 rounded-xl bg-parchment-200 hover:bg-parchment-300 text-charcoal-700 transition-colors"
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
              <div className="flex flex-wrap items-center gap-2 self-start md:self-end rounded-2xl bg-[#FAF7F2]/90 backdrop-blur-md border border-parchment-300/90 shadow-watercolor p-2">
                <button
                  type="button"
                  onClick={() => setShowPomo((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold transition-colors ${
                    showPomo
                      ? 'bg-charcoal-900 text-parchment-50'
                      : 'bg-parchment-100 text-charcoal-700 hover:bg-parchment-200'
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
                      ? 'bg-sage-700 text-parchment-50'
                      : 'bg-parchment-100 text-charcoal-700 hover:bg-parchment-200'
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
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-semibold bg-terracotta-50 text-terracotta-700 border border-terracotta-200 hover:bg-terracotta-600 hover:text-parchment-50 transition-colors"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Controls</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
