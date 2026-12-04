'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { useToolTransfer } from '@/context/ToolTransferContext';

const PRESETS = [
  { label: 'Every 5 min', expr: '*/5 * * * *' },
  { label: 'Market Open (9:15 AM)', expr: '15 9 * * 1-5' },
  { label: 'Market Close (3:30 PM)', expr: '30 15 * * 1-5' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Midnight Daily', expr: '0 0 * * *' },
  { label: 'Monthly 1st', expr: '0 9 1 * *' },
];

const MONTHS_MAP: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
  JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

const DOW_MAP: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
};

function parseCronField(
  token: string,
  min: number,
  max: number,
  names?: Record<string, number>
): Set<number> | null {
  const result = new Set<number>();
  const parts = token.toUpperCase().split(',');

  const mapVal = (s: string) => {
    if (names && s in names) return names[s];
    if (!/^\d+$/.test(s)) return NaN;
    return Number(s);
  };

  for (const part of parts) {
    const [rangeStr, stepStr] = part.split('/');
    const step = stepStr ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step < 1) return null;

    if (rangeStr === '*') {
      for (let v = min; v <= max; v += step) result.add(v);
    } else if (rangeStr.includes('-')) {
      const [aStr, bStr] = rangeStr.split('-');
      const a = mapVal(aStr);
      const b = mapVal(bStr);
      if (Number.isNaN(a) || Number.isNaN(b) || a < min || b > max || a > b) return null;
      for (let v = a; v <= b; v += step) result.add(v);
    } else {
      const v = mapVal(rangeStr);
      if (Number.isNaN(v) || v < min || v > max) return null;
      if (stepStr) {
        for (let x = v; x <= max; x += step) result.add(x);
      } else {
        result.add(v);
      }
    }
  }

  return result;
}

function explainCron(parts: string[]): string {
  const [min, hour, dom, mon, dow] = parts;
  const segments: string[] = [];

  if (min.startsWith('*/')) segments.push(`Every ${min.slice(2)} minutes`);
  else if (min === '*') segments.push('Every minute');
  else segments.push(`At minute ${min}`);

  if (hour.startsWith('*/')) segments.push(`every ${hour.slice(2)} hours`);
  else if (hour !== '*') segments.push(`at hour ${hour}`);

  if (dom !== '*') segments.push(`on day ${dom} of the month`);
  if (mon !== '*') segments.push(`in month ${mon}`);
  if (dow === '1-5') segments.push('Monday through Friday');
  else if (dow === '0,6' || dow === '6,0') segments.push('on weekends');
  else if (dow !== '*') segments.push(`on weekday(s) ${dow}`);

  return `${segments.join(', ')} (IST / Asia/Kolkata).`;
}

function formatISTDate(utcMs: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(utcMs));
}

export default function CronParserTool() {
  const [expr, setExpr] = useState('15 9 * * 1-5');
  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (payload?.type === 'text' && payload.text) {
      setExpr(payload.text.trim());
    }
  }, [consumeTransferPayload]);

  const parsed = useMemo(() => {
    const parts = expr.trim().split(/\s+/);
    if (parts.length !== 5) {
      return {
        valid: false as const,
        error: 'Cron expression must have exactly 5 fields: minute hour day-of-month month day-of-week.',
      };
    }

    const mins = parseCronField(parts[0], 0, 59);
    const hours = parseCronField(parts[1], 0, 23);
    const doms = parseCronField(parts[2], 1, 31);
    const mons = parseCronField(parts[3], 1, 12, MONTHS_MAP);
    const dows = parseCronField(parts[4], 0, 6, DOW_MAP);

    if (!mins || !hours || !doms || !mons || !dows) {
      return {
        valid: false as const,
        error: 'Invalid field syntax or out-of-range value in one of the 5 Cron fields.',
      };
    }

    // Step minute-by-minute in IST (UTC+05:30 = +330 mins) to compute next 10 triggers
    const IST_OFFSET_MS = 330 * 60 * 1000;
    const nowMinUtc = Math.ceil(Date.now() / 60000) * 60000;
    const triggers: { ist: string; utc: string }[] = [];
    const domWild = parts[2] === '*';
    const dowWild = parts[4] === '*';

    for (let step = 0; step < 525600 && triggers.length < 10; step++) {
      const utcMs = nowMinUtc + step * 60000;
      const istWall = new Date(utcMs + IST_OFFSET_MS);
      const m = istWall.getUTCMinutes();
      const h = istWall.getUTCHours();
      const dom = istWall.getUTCDate();
      const mon = istWall.getUTCMonth() + 1;
      const dow = istWall.getUTCDay();

      if (!mins.has(m) || !hours.has(h) || !mons.has(mon)) continue;
      const domMatch = doms.has(dom);
      const dowMatch = dows.has(dow);
      const dayMatches =
        !domWild && !dowWild ? domMatch || dowMatch : domMatch && dowMatch;
      if (!dayMatches) continue;

      triggers.push({
        ist: formatISTDate(utcMs),
        utc: new Date(utcMs).toUTCString().replace(':00 GMT', ' UTC'),
      });
    }

    return {
      valid: true as const,
      parts,
      explanation: explainCron(parts),
      triggers,
    };
  }, [expr]);

  const updateField = (idx: number, val: string) => {
    const parts = expr.trim().split(/\s+/);
    while (parts.length < 5) parts.push('*');
    parts[idx] = val.trim() || '*';
    setExpr(parts.slice(0, 5).join(' '));
  };

  const fields = expr.trim().split(/\s+/);

  return (
    <div className="space-y-4">
      <ToolPanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setExpr(p.expr)}
                className="px-3 py-1 rounded-xl text-xs font-mono font-semibold bg-parchment-200/80 hover:bg-terracotta-50 hover:text-terracotta-700 border border-parchment-300 text-charcoal-800"
              >
                {p.label}
              </button>
            ))}
          </div>
          <CopyButton text={expr} label="Copy Cron" />
        </div>

        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          className="w-full px-4 py-3 rounded-2xl bg-parchment-100 border border-parchment-300 font-mono text-lg font-bold text-charcoal-900 tracking-wider text-center focus:outline-none focus:border-terracotta-600"
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Minute (0-59)', idx: 0 },
            { label: 'Hour (0-23)', idx: 1 },
            { label: 'Day (1-31)', idx: 2 },
            { label: 'Month (1-12)', idx: 3 },
            { label: 'Weekday (0-6)', idx: 4 },
          ].map((f) => (
            <label key={f.label} className="space-y-1 block">
              <span className="text-[11px] font-mono text-charcoal-500 block">{f.label}</span>
              <input
                type="text"
                value={fields[f.idx] ?? '*'}
                onChange={(e) => updateField(f.idx, e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs font-bold text-center text-charcoal-900"
              />
            </label>
          ))}
        </div>
      </ToolPanel>

      {!parsed.valid ? (
        <div className="rounded-xl px-4 py-3 bg-terracotta-50 border border-terracotta-500/40 text-terracotta-700 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{parsed.error}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <ToolPanel className="lg:col-span-5 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
              Plain-English Schedule
            </div>
            <p className="text-base font-semibold text-charcoal-900 leading-relaxed">
              {parsed.explanation}
            </p>
            <div className="p-3 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono text-charcoal-600 space-y-1">
              <div><strong className="text-charcoal-800">*</strong> = any value</div>
              <div><strong className="text-charcoal-800">*/n</strong> = step interval</div>
              <div><strong className="text-charcoal-800">1-5</strong> = Monday to Friday (0=Sun)</div>
            </div>
          </ToolPanel>

          <ToolPanel className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
              <Clock className="w-4 h-4 text-terracotta-600" />
              <span>Next 10 Trigger Timestamps (IST)</span>
            </div>
            {parsed.triggers.length === 0 ? (
              <p className="text-xs font-mono text-charcoal-500">
                No matching trigger found within the next 365 days.
              </p>
            ) : (
              <div className="divide-y divide-parchment-200 rounded-xl border border-parchment-300 bg-parchment-100/70 overflow-hidden">
                {parsed.triggers.map((t, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 text-xs font-mono"
                  >
                    <span className="font-bold text-charcoal-900">
                      <span className="text-terracotta-600 mr-2">#{i + 1}</span>
                      {t.ist} IST
                    </span>
                    <span className="text-[11px] text-charcoal-500">{t.utc}</span>
                  </div>
                ))}
              </div>
            )}
          </ToolPanel>
        </div>
      )}
    </div>
  );
}
