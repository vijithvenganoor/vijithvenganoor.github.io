'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';
import { Download, Upload, X } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadBlob, downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';

type QrMode = 'url' | 'text' | 'wifi' | 'upi';
type EccLevel = 'L' | 'M' | 'Q' | 'H';

export default function QrGeneratorTool() {
  const [mode, setMode] = useState<QrMode>('url');
  const [urlVal, setUrlVal] = useState('https://vijithvenganoor.github.io/tools/');
  const [textVal, setTextVal] = useState('100% Client-Side Utility Suite');
  const [wifiSsid, setWifiSsid] = useState('StudioGuest');
  const [wifiPass, setWifiPass] = useState('watercolor2026');
  const [wifiType, setWifiType] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  const [upiPa, setUpiPa] = useState('vijith@upi');
  const [upiPn, setUpiPn] = useState('Vijith V S');
  const [upiAm, setUpiAm] = useState('500');
  const [upiTn, setUpiTn] = useState('Coffee');

  const [fgColor, setFgColor] = useState('#18181B');
  const [bgColor, setBgColor] = useState('#FAF7F2');
  const [ecc, setEcc] = useState<EccLevel>('H');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(22);
  const [svgMarkup, setSvgMarkup] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      const t = payload.text.trim();
      if (/^https?:\/\//i.test(t)) {
        setMode('url');
        setUrlVal(t);
      } else {
        setMode('text');
        setTextVal(t);
      }
    }
  }, [consumeTransferPayload]);

  const payload = useMemo(() => {
    if (mode === 'url') return urlVal.trim() || 'https://vijithvenganoor.github.io/';
    if (mode === 'text') return textVal || 'Hello';
    if (mode === 'wifi') {
      return `WIFI:T:${wifiType};S:${wifiSsid};P:${wifiType === 'nopass' ? '' : wifiPass};;`;
    }
    const params = new URLSearchParams();
    if (upiPa.trim()) params.set('pa', upiPa.trim());
    if (upiPn.trim()) params.set('pn', upiPn.trim());
    if (upiAm.trim()) params.set('am', upiAm.trim());
    params.set('cu', 'INR');
    if (upiTn.trim()) params.set('tn', upiTn.trim());
    return `upi://pay?${params.toString()}`;
  }, [mode, urlVal, textVal, wifiSsid, wifiPass, wifiType, upiPa, upiPn, upiAm, upiTn]);

  useEffect(() => {
    let cancelled = false;

    const renderQr = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      await QRCode.toCanvas(canvas, payload, {
        width: 360,
        margin: 2,
        errorCorrectionLevel: ecc,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });

      if (logoDataUrl && !cancelled) {
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
          if (!ctx || cancelled) return;
          const size = Math.round((canvas.width * logoScale) / 100);
          const x = Math.round((canvas.width - size) / 2);
          const y = Math.round((canvas.height - size) / 2);
          const pad = 6;

          ctx.fillStyle = bgColor;
          ctx.beginPath();
          ctx.roundRect(x - pad, y - pad, size + pad * 2, size + pad * 2, 10);
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x, y, size, size, 8);
          ctx.clip();
          ctx.drawImage(img, x, y, size, size);
          ctx.restore();
        };
        img.src = logoDataUrl;
      }

      const rawSvg = await QRCode.toString(payload, {
        type: 'svg',
        margin: 2,
        errorCorrectionLevel: ecc,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });

      if (!cancelled) {
        if (logoDataUrl) {
          // Embed center logo image inside SVG viewBox
          const vbMatch = rawSvg.match(/viewBox="0 0 (\d+) (\d+)"/);
          const vbSize = vbMatch ? Number(vbMatch[1]) : 41;
          const logoVb = (vbSize * logoScale) / 100;
          const pos = (vbSize - logoVb) / 2;
          const pad = logoVb * 0.12;
          const overlay = `<rect x="${(pos - pad).toFixed(2)}" y="${(pos - pad).toFixed(2)}" width="${(logoVb + pad * 2).toFixed(2)}" height="${(logoVb + pad * 2).toFixed(2)}" rx="${(pad * 1.2).toFixed(2)}" fill="${bgColor}"/><image href="${logoDataUrl}" x="${pos.toFixed(2)}" y="${pos.toFixed(2)}" width="${logoVb.toFixed(2)}" height="${logoVb.toFixed(2)}" preserveAspectRatio="xMidYMid slice"/>`;
          setSvgMarkup(rawSvg.replace('</svg>', `${overlay}</svg>`));
        } else {
          setSvgMarkup(rawSvg);
        }
      }
    };

    renderQr().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [payload, fgColor, bgColor, ecc, logoDataUrl, logoScale]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoDataUrl(reader.result);
        setEcc('H');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `qr-${mode}.png`);
    }, 'image/png');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Configuration */}
      <ToolPanel className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'url', label: 'URL' },
              { id: 'text', label: 'Plain Text' },
              { id: 'wifi', label: 'Wi-Fi' },
              { id: 'upi', label: 'UPI Payment' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-semibold border transition-colors ${
                mode === tab.id
                  ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                  : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mode-specific Inputs */}
        {mode === 'url' && (
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Target URL</label>
            <input
              type="url"
              value={urlVal}
              onChange={(e) => setUrlVal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </div>
        )}

        {mode === 'text' && (
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Plain Text</label>
            <textarea
              rows={3}
              value={textVal}
              onChange={(e) => setTextVal(e.target.value)}
              className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </div>
        )}

        {mode === 'wifi' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Network (SSID)</label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Encryption</label>
              <select
                value={wifiType}
                onChange={(e) => setWifiType(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (None)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Password</label>
              <input
                type="text"
                value={wifiPass}
                disabled={wifiType === 'nopass'}
                onChange={(e) => setWifiPass(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs disabled:opacity-40"
              />
            </div>
          </div>
        )}

        {mode === 'upi' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">UPI ID (pa)</label>
              <input
                type="text"
                value={upiPa}
                onChange={(e) => setUpiPa(e.target.value)}
                placeholder="name@bank"
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Payee Name (pn)</label>
              <input
                type="text"
                value={upiPn}
                onChange={(e) => setUpiPn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Amount INR (optional)</label>
              <input
                type="number"
                value={upiAm}
                onChange={(e) => setUpiAm(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono font-bold text-charcoal-700 block">Note (tn)</label>
              <input
                type="text"
                value={upiTn}
                onChange={(e) => setUpiTn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>
          </div>
        )}

        {/* Style & Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-parchment-300">
          <div className="space-y-1">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Foreground</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-9 h-9 rounded-lg border border-parchment-300 cursor-pointer"
              />
              <span className="font-mono text-xs text-charcoal-700">{fgColor}</span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Background</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-9 h-9 rounded-lg border border-parchment-300 cursor-pointer"
              />
              <span className="font-mono text-xs text-charcoal-700">{bgColor}</span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono font-bold text-charcoal-700 block">Error Correction</label>
            <select
              value={ecc}
              onChange={(e) => setEcc(e.target.value as EccLevel)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            >
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30% — Best for Logo)</option>
            </select>
          </div>
        </div>

        {/* Center Logo Upload */}
        <div className="pt-2 border-t border-parchment-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-900"
            >
              <Upload className="w-3.5 h-3.5 text-terracotta-600" />
              {logoDataUrl ? 'Change Center Logo' : 'Upload Center Logo'}
            </button>
            {logoDataUrl && (
              <button
                type="button"
                onClick={() => setLogoDataUrl(null)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-mono text-terracotta-600 hover:bg-terracotta-50"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          {logoDataUrl && (
            <label className="flex items-center gap-2 text-xs font-mono text-charcoal-700">
              <span>Logo Size: {logoScale}%</span>
              <input
                type="range"
                min={14}
                max={30}
                value={logoScale}
                onChange={(e) => setLogoScale(Number(e.target.value))}
                className="accent-terracotta-600"
              />
            </label>
          )}
        </div>

        <div className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-charcoal-600 truncate">{payload}</span>
          <CopyButton text={payload} label="Copy URI" className="shrink-0" />
        </div>
      </ToolPanel>

      {/* Live Preview & Export */}
      <ToolPanel className="lg:col-span-5 flex flex-col items-center justify-between gap-5">
        <div className="w-full text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
          Live QR Preview
        </div>
        <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300 shadow-sm">
          <canvas ref={canvasRef} className="w-64 h-64 sm:w-72 sm:h-72 rounded-xl" />
        </div>
        <div className="w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export PNG
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(svgMarkup, `qr-${mode}.svg`, 'image/svg+xml')}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-parchment-50 text-xs font-mono font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export SVG
          </button>
        </div>
      </ToolPanel>
    </div>
  );
}
