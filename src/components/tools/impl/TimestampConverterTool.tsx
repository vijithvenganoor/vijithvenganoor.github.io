'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

function formatIST(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

function toDatetimeLocalValue(date: Date, tz: 'IST' | 'UTC'): string {
  const offsetMs = tz === 'IST' ? 330 * 60 * 1000 : 0;
  const shifted = new Date(date.getTime() + offsetMs);
  return shifted.toISOString().slice(0, 19);
}

export default function TimestampConverterTool() {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<'auto' | 's' | 'ms'>('auto');

  const [dateInput, setDateInput] = useState(() => toDatetimeLocalValue(new Date(), 'IST'));
  const [dateTz, setDateTz] = useState<'IST' | 'UTC'>('IST');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      setEpochInput(payload.text.trim());
    }
  }, [consumeTransferPayload]);

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const epochParsed = useMemo(() => {
    const num = Number(epochInput.trim());
    if (!epochInput.trim() || Number.isNaN(num)) {
      return { valid: false, ms: 0, sec: 0, date: null as Date | null };
    }
    const isMs = unit === 'ms' || (unit === 'auto' && Math.abs(num) > 1e11);
    const ms = isMs ? num : num * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return { valid: false, ms: 0, sec: 0, date: null };
    return { valid: true, ms: Math.round(ms), sec: Math.floor(ms / 1000), date: d };
  }, [epochInput, unit]);

  const dateParsed = useMemo(() => {
    if (!dateInput) return null;
    const suffix = dateTz === 'IST' ? '+05:30' : 'Z';
    const d = new Date(`${dateInput}${suffix}`);
    if (Number.isNaN(d.getTime())) return null;
    return {
      sec: Math.floor(d.getTime() / 1000),
      ms: d.getTime(),
      iso: d.toISOString(),
      ist: formatIST(d),
    };
  }, [dateInput, dateTz]);

  return (
    <div className="space-y-5">
      {/* Live Current Clock */}
      <ToolPanel className="flex flex-wrap items-center justify-between gap-4 bg-sage-50/70 border-sage-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sage-700 text-parchment-50 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-sage-800 font-bold">
              Current Unix Epoch (Live)
            </div>
            <div className="text-lg sm:text-xl font-extrabold font-mono text-charcoal-900">
              {nowSec} <span className="text-xs font-normal text-charcoal-500">seconds</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={String(nowSec)} label="Copy Epoch" />
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setEpochInput(String(Math.floor(now.getTime() / 1000)));
              setDateInput(toDatetimeLocalValue(now, dateTz));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-50 border border-parchment-300 hover:border-terracotta-600 text-charcoal-800"
          >
            <RefreshCw className="w-3.5 h-3.5 text-terracotta-600" />
            Use Now
          </button>
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Epoch -> Human Date */}
        <ToolPanel className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
              Epoch → IST / UTC Date
            </h2>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'auto' | 's' | 'ms')}
              className="px-2.5 py-1 rounded-lg bg-parchment-100 border border-parchment-300 font-mono text-xs"
            >
              <option value="auto">Auto-detect (s / ms)</option>
              <option value="s">Seconds (s)</option>
              <option value="ms">Milliseconds (ms)</option>
            </select>
          </div>

          <input
            type="text"
            value={epochInput}
            onChange={(e) => setEpochInput(e.target.value)}
            placeholder="e.g. 1733155200"
            className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />

          {epochParsed.valid && epochParsed.date ? (
            <div className="space-y-2.5">
              {[
                { label: 'IST (Asia/Kolkata)', val: formatIST(epochParsed.date) },
                { label: 'UTC', val: epochParsed.date.toUTCString() },
                { label: 'ISO 8601', val: epochParsed.date.toISOString() },
                { label: 'Local Browser', val: epochParsed.date.toLocaleString() },
                { label: 'Milliseconds', val: String(epochParsed.ms) },
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-charcoal-500">
                      {row.label}
                    </div>
                    <div className="font-mono text-xs font-bold text-charcoal-900 truncate">
                      {row.val}
                    </div>
                  </div>
                  <CopyButton text={row.val} label="Copy" className="shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono text-terracotta-600">
              Enter a valid numeric Unix timestamp.
            </p>
          )}
        </ToolPanel>

        {/* Human Date -> Epoch */}
        <ToolPanel className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
              Date &amp; Time → Unix Epoch
            </h2>
            <div className="flex gap-1.5">
              {(['IST', 'UTC'] as const).map((tz) => (
                <button
                  key={tz}
                  type="button"
                  onClick={() => setDateTz(tz)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                    dateTz === tz
                      ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                      : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                  }`}
                >
                  {tz}
                </button>
              ))}
            </div>
          </div>

          <input
            type="datetime-local"
            step="1"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />

          {dateParsed ? (
            <div className="space-y-2.5">
              {[
                { label: 'Unix Timestamp (Seconds)', val: String(dateParsed.sec) },
                { label: 'Unix Timestamp (Milliseconds)', val: String(dateParsed.ms) },
                { label: 'IST Equivalent', val: dateParsed.ist },
                { label: 'ISO 8601 (UTC)', val: dateParsed.iso },
              ].map((row) => (
                <div
                  key={row.label}
                  className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-charcoal-500">
                      {row.label}
                    </div>
                    <div className="font-mono text-xs font-bold text-charcoal-900 truncate">
                      {row.val}
                    </div>
                  </div>
                  <CopyButton text={row.val} label="Copy" className="shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono text-terracotta-600">Select a valid date and time.</p>
          )}
        </ToolPanel>
      </div>
    </div>
  );
}
