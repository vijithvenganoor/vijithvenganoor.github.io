'use client';

import React, { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile, formatINR } from '@/lib/toolUtils';

interface YearRow {
  year: number;
  invested: number;
  value: number;
  gains: number;
}

export default function SipCalculatorTool() {
  const [monthlySip, setMonthlySip] = useState(15000);
  const [lumpsum, setLumpsum] = useState(100000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(15);
  const [stepUpPct, setStepUpPct] = useState(0);

  const schedule = useMemo(() => {
    const monthlyRate = annualReturn / 100 / 12;
    let balance = Math.max(0, lumpsum);
    let totalInvested = Math.max(0, lumpsum);
    let currentSip = Math.max(0, monthlySip);
    const rows: YearRow[] = [];

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        balance = (balance + currentSip) * (1 + monthlyRate);
        totalInvested += currentSip;
      }
      rows.push({
        year: y,
        invested: Math.round(totalInvested),
        value: Math.round(balance),
        gains: Math.round(balance - totalInvested),
      });
      if (stepUpPct > 0) {
        currentSip = currentSip * (1 + stepUpPct / 100);
      }
    }

    const finalRow = rows[rows.length - 1] ?? {
      year: 0,
      invested: totalInvested,
      value: balance,
      gains: balance - totalInvested,
    };
    const maxVal = Math.max(1, finalRow.value);

    return { rows, finalRow, maxVal };
  }, [monthlySip, lumpsum, annualReturn, years, stepUpPct]);

  const csvContent = useMemo(() => {
    const header = 'Year,Invested (INR),Estimated Gains (INR),Total Value (INR)';
    const lines = schedule.rows.map((r) => `${r.year},${r.invested},${r.gains},${r.value}`);
    return [header, ...lines].join('\n');
  }, [schedule.rows]);

  const summary = `Monthly SIP: ${formatINR(monthlySip)} | Lumpsum: ${formatINR(lumpsum)} | Return: ${annualReturn}% p.a. | Tenure: ${years} yrs | Invested: ${formatINR(schedule.finalRow.invested)} | Gains: ${formatINR(schedule.finalRow.gains)} | Final Value: ${formatINR(schedule.finalRow.value)}`;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <ToolPanel className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            SIP &amp; Lumpsum Parameters
          </h2>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-charcoal-700 font-semibold">Monthly SIP</span>
                <span className="font-bold text-terracotta-600">{formatINR(monthlySip)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={200000}
                step={1000}
                value={monthlySip}
                onChange={(e) => setMonthlySip(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
              <input
                type="number"
                min={0}
                value={monthlySip}
                onChange={(e) => setMonthlySip(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-charcoal-700 font-semibold">Initial Lumpsum</span>
                <span className="font-bold text-sage-700">{formatINR(lumpsum)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={2500000}
                step={10000}
                value={lumpsum}
                onChange={(e) => setLumpsum(Number(e.target.value))}
                className="w-full accent-sage-700"
              />
              <input
                type="number"
                min={0}
                value={lumpsum}
                onChange={(e) => setLumpsum(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-charcoal-700 font-semibold">Expected Return (p.a.)</span>
                <span className="font-bold text-charcoal-900">{annualReturn}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={0.5}
                value={annualReturn}
                onChange={(e) => setAnnualReturn(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-charcoal-700 font-semibold">Time Horizon</span>
                <span className="font-bold text-charcoal-900">{years} Years</span>
              </div>
              <input
                type="range"
                min={1}
                max={40}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-charcoal-700 font-semibold">Annual SIP Step-Up</span>
                <span className="font-bold text-charcoal-900">{stepUpPct}% / yr</span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                value={stepUpPct}
                onChange={(e) => setStepUpPct(Number(e.target.value))}
                className="w-full accent-sage-700"
              />
            </div>
          </div>
        </ToolPanel>

        {/* Summary + Chart */}
        <ToolPanel className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
              Compounding Projection
            </h2>
            <div className="flex items-center gap-2">
              <CopyButton text={summary} label="Copy Summary" />
              <button
                type="button"
                onClick={() => downloadTextFile(csvContent, 'sip-projection.csv', 'text/csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 hover:bg-sage-800"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300">
              <div className="text-[11px] font-mono text-charcoal-500 uppercase">Total Invested</div>
              <div className="text-lg sm:text-xl font-extrabold font-mono text-charcoal-900 mt-1">
                {formatINR(schedule.finalRow.invested)}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <div className="text-[11px] font-mono text-sage-700 uppercase">Est. Wealth Gains</div>
              <div className="text-lg sm:text-xl font-extrabold font-mono text-sage-800 mt-1">
                {formatINR(schedule.finalRow.gains)}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-terracotta-50 border border-terracotta-200">
              <div className="text-[11px] font-mono text-terracotta-700 uppercase">Maturity Value</div>
              <div className="text-lg sm:text-xl font-extrabold font-mono text-terracotta-700 mt-1">
                {formatINR(schedule.finalRow.value)}
              </div>
            </div>
          </div>

          {/* Stacked Bar Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-charcoal-500">
              <span>Year-by-Year Growth</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-charcoal-800 inline-block" /> Invested
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-terracotta-600 inline-block" /> Gains
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300 flex items-end gap-1.5 h-52 overflow-x-auto">
              {schedule.rows.map((r) => {
                const invH = Math.round((r.invested / schedule.maxVal) * 100);
                const gainH = Math.max(0, Math.round((r.gains / schedule.maxVal) * 100));
                return (
                  <div
                    key={r.year}
                    className="flex-1 min-w-[14px] h-full flex flex-col justify-end items-center group relative"
                    title={`Year ${r.year}: Invested ${formatINR(r.invested)} | Gains ${formatINR(r.gains)} | Total ${formatINR(r.value)}`}
                  >
                    <div className="w-full max-w-[24px] flex flex-col justify-end h-full">
                      <div
                        className="w-full bg-terracotta-600 rounded-t-sm transition-all"
                        style={{ height: `${gainH}%` }}
                      />
                      <div
                        className="w-full bg-charcoal-800 rounded-b-sm transition-all"
                        style={{ height: `${invH}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-mono text-charcoal-500 mt-1">{r.year}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Year Table */}
          <div className="max-h-56 overflow-y-auto rounded-2xl border border-parchment-300 bg-parchment-100/70">
            <table className="w-full text-xs font-mono">
              <thead className="bg-parchment-200/80 sticky top-0 text-charcoal-700">
                <tr>
                  <th className="py-2 px-3 text-left">Year</th>
                  <th className="py-2 px-3 text-right">Invested</th>
                  <th className="py-2 px-3 text-right">Gains</th>
                  <th className="py-2 px-3 text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-parchment-200">
                {schedule.rows.map((r) => (
                  <tr key={r.year}>
                    <td className="py-1.5 px-3 font-bold text-charcoal-900">Yr {r.year}</td>
                    <td className="py-1.5 px-3 text-right text-charcoal-700">{formatINR(r.invested)}</td>
                    <td className="py-1.5 px-3 text-right text-sage-700 font-semibold">
                      {formatINR(r.gains)}
                    </td>
                    <td className="py-1.5 px-3 text-right font-bold text-charcoal-900">
                      {formatINR(r.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolPanel>
      </div>
    </div>
  );
}
