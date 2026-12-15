'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Download } from 'lucide-react';
import { DropZone, ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useTheme } from '@/components/ThemeProvider';

function encodeWavFromAudioBuffer(buffer: AudioBuffer, startSec: number, endSec: number): Blob {
  const sampleRate = buffer.sampleRate;
  const numChannels = buffer.numberOfChannels;
  const startSample = Math.max(0, Math.floor(startSec * sampleRate));
  const endSample = Math.min(buffer.length, Math.floor(endSec * sampleRate));
  const frameCount = Math.max(1, endSample - startSample);

  const bytesPerSample = 2; // 16-bit PCM
  const dataSize = frameCount * numChannels * bytesPerSample;
  const wavBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const channels = Array.from({ length: numChannels }, (_, ch) => buffer.getChannelData(ch));
  for (let i = startSample; i < startSample + frameCount; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] ?? 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

export default function AudioTrimmerTool() {
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [fileName, setFileName] = useState('');
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [playing, setPlaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const { consumeTransferPayload } = useToolTransfer();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'file' && payload.files?.[0]) {
      handleFiles([payload.files[0]]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consumeTransferPayload]);

  const stopPlayback = () => {
    try {
      sourceRef.current?.stop();
    } catch {
      // ignore if already stopped
    }
    sourceRef.current = null;
    setPlaying(false);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    stopPlayback();
    setFileName(file.name);

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const arrayBuf = await file.arrayBuffer();
    const decoded = await ctxRef.current.decodeAudioData(arrayBuf);
    setAudioBuffer(decoded);
    setStartSec(0);
    setEndSec(Number(decoded.duration.toFixed(2)));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !audioBuffer) return;
    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = isDark ? '#141210' : '#FAF7F2';
    ctx.fillRect(0, 0, width, height);

    const data = audioBuffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / width));
    const mid = height / 2;

    const startRatio = startSec / Math.max(0.01, audioBuffer.duration);
    const endRatio = endSec / Math.max(0.01, audioBuffer.duration);
    const selX1 = startRatio * width;
    const selX2 = endRatio * width;

    // Highlight selected region
    ctx.fillStyle = isDark ? 'rgba(224, 122, 82, 0.18)' : 'rgba(200, 90, 50, 0.14)';
    ctx.fillRect(selX1, 0, Math.max(2, selX2 - selX1), height);

    for (let x = 0; x < width; x++) {
      let min = 1;
      let max = -1;
      const offset = x * step;
      for (let j = 0; j < step; j++) {
        const v = data[offset + j] ?? 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const inSelection = x >= selX1 && x <= selX2;
      ctx.fillStyle = inSelection
        ? isDark
          ? '#E07A52'
          : '#C85A32'
        : isDark
        ? '#5C544B'
        : '#A8A29E';
      const y1 = (1 + min) * mid;
      const y2 = (1 + max) * mid;
      ctx.fillRect(x, y1, 1, Math.max(1, y2 - y1));
    }

    // Draw start & end handles
    ctx.fillStyle = isDark ? '#6B9B76' : '#3A5A40';
    ctx.fillRect(selX1, 0, 2, height);
    ctx.fillRect(Math.max(0, selX2 - 2), 0, 2, height);
  }, [audioBuffer, startSec, endSec, isDark]);

  const togglePlay = async () => {
    if (!audioBuffer) return;
    if (playing) {
      stopPlayback();
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }
    const src = ctxRef.current.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(ctxRef.current.destination);
    const dur = Math.max(0.05, endSec - startSec);
    src.onended = () => setPlaying(false);
    src.start(0, startSec, dur);
    sourceRef.current = src;
    setPlaying(true);
  };

  const handleDownloadWav = () => {
    if (!audioBuffer) return;
    const wavBlob = encodeWavFromAudioBuffer(audioBuffer, startSec, endSec);
    const base = fileName.replace(/\.[^.]+$/, '') || 'audio';
    downloadBlob(wavBlob, `${base}-trimmed.wav`);
  };

  return (
    <div className="space-y-4">
      <DropZone
        accept="audio/*"
        onFiles={handleFiles}
        title="Drop an MP3, WAV, OGG, or M4A audio file to trim locally"
        subtitle="Decoded & cut with native Web Audio API (AudioContext) — no ffmpeg/SharedArrayBuffer"
      />

      {audioBuffer && (
        <ToolPanel className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-charcoal-700">
              <strong className="text-charcoal-900">{fileName}</strong> • Duration:{' '}
              {audioBuffer.duration.toFixed(2)}s • {audioBuffer.sampleRate} Hz •{' '}
              {audioBuffer.numberOfChannels}ch
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-sage-700 hover:bg-sage-800 text-parchment-50 transition-colors"
              >
                {playing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Stop Preview' : 'Preview Selection'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadWav}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Trimmed WAV
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-parchment-300 bg-parchment-100 p-3">
            <canvas ref={canvasRef} width={960} height={180} className="w-full h-36 sm:h-44 rounded-xl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="font-bold text-charcoal-700">Start (seconds)</span>
                <span className="font-bold text-sage-700">{startSec.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.1, endSec - 0.1)}
                step={0.05}
                value={startSec}
                onChange={(e) => setStartSec(Number(e.target.value))}
                className="w-full accent-sage-700"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="font-bold text-charcoal-700">End (seconds)</span>
                <span className="font-bold text-terracotta-600">
                  {endSec.toFixed(2)}s (Clip: {(endSec - startSec).toFixed(2)}s)
                </span>
              </div>
              <input
                type="range"
                min={Math.min(audioBuffer.duration, startSec + 0.1)}
                max={audioBuffer.duration}
                step={0.05}
                value={endSec}
                onChange={(e) => setEndSec(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>
          </div>
        </ToolPanel>
      )}
    </div>
  );
}
