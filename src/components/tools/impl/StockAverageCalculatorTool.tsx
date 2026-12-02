'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { formatINR } from '@/lib/toolUtils';

interface Tranche {
  id: number;
  price: number;
  qty: number;
}

export default function StockAverageCalculatorTool() {
  const [tranches, setTranches] = useState<Tranche[]>([
    { id: 1, price: 620, qty: 50 },
    { id: 2, price: 540, qty: 75 },
  ]);
  const [cmp, setCmp] = useState(550);

  const calc = useMemo(() => {
    let totalShares = 0;
    let totalInvested = 0;

    tranches.forEach((t) => {
      const q = Math.max(0, t.qty);
      const p = Math.max(0, t.price);
      totalShares += q;
      totalInvested += q * p;
    });

    const avgPrice = totalShares > 0 ? totalInvested / totalShares : 0;
    const currentValue = totalShares * Math.max(0, cmp);
    const unrealizedPnl = currentValue - totalInvested;
    const pnlPct = totalInvested > 0 ? (unrealizedPnl / totalInvested) * 100 : 0;
    const moveToBreakevenPct =
      cmp > 0 && avgPrice > cmp ? ((avgPrice - cmp) / cmp) * 100 : 0;

    return {
      totalShares,
      totalInvested,
      avgPrice,
      currentValue,
      unrealizedPnl,
      pnlPct,
      moveToBreakevenPct,
    };
  }, [tranches, cmp]);

  const addTranche = () => {
    const lastPrice = tranches[tranches.length - 1]?.price ?? 500;
    setTranches((prev) => [
      ...prev,
      { id: Date.now(), price: Math.max(1, Math.round(lastPrice * 0.9)), qty: 50 },
    ]);
  };

  const summary = [
    `Total Shares: ${calc.totalShares}`,
    `Total Invested: ${formatINR(calc.totalInvested, 2)}`,
    `New Average Price: ${formatINR(calc.avgPrice, 2)}`,
    `Current Market Price: ${formatINR(cmp, 2)}`,
    `Move Needed to Break Even: +${calc.moveToBreakevenPct.toFixed(2)}%`,
  ].join('\n');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <ToolPanel className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            Buy Tranches
          </h2>
          <button
            type="button"
            onClick={addTranche}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 hover:bg-sage-800 text-parchment-50 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Tranche
          </button>
        </div>

        <div className="space-y-2.5">
          {tranches.map((t, idx) => (
            <div
              key={t.id}
              className="grid grid-cols-12 gap-2.5 items-end p-3 rounded-2xl bg-parchment-100 border border-parchment-300"
            >
              <div className="col-span-2 font-mono text-xs font-bold text-charcoal-500 pb-2">
                Buy #{idx + 1}
              </div>
              <label className="col-span-4 space-y-1">
                <span className="text-[11px] font-mono text-charcoal-600 block">Price (₹)</span>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={t.price}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setTranches((prev) =>
                      prev.map((row) => (row.id === t.id ? { ...row, price: val } : row))
                    );
                  }}
                  className="w-full px-3 py-1.5 rounded-xl bg-parchment-50 border border-parchment-300 font-mono text-xs"
                />
              </label>
              <label className="col-span-4 space-y-1">
                <span className="text-[11px] font-mono text-charcoal-600 block">Quantity</span>
                <input
                  type="number"
                  min={0}
                  value={t.qty}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setTranches((prev) =>
                      prev.map((row) => (row.id === t.id ? { ...row, qty: val } : row))
                    );
                  }}
                  className="w-full px-3 py-1.5 rounded-xl bg-parchment-50 border border-parchment-300 font-mono text-xs"
                />
              </label>
              <div className="col-span-2 flex justify-end pb-1">
                <button
                  type="button"
                  disabled={tranches.length <= 1}
                  onClick={() => setTranches((prev) => prev.filter((row) => row.id !== t.id))}
                  aria-label="Remove tranche"
                  className="p-2 rounded-xl text-charcoal-400 hover:text-terracotta-600 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <label className="block space-y-1 pt-2 border-t border-parchment-300">
          <span className="text-xs font-mono font-semibold text-charcoal-700">
            Current Market Price (₹) — for Breakeven % Check
          </span>
          <input
            type="number"
            min={0}
            step="0.05"
            value={cmp}
            onChange={(e) => setCmp(Math.max(0, Number(e.target.value) || 0))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
          />
        </label>
      </ToolPanel>

      <ToolPanel className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            Averaged Position
          </h2>
          <CopyButton text={summary} label="Copy Summary" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200">
            <div className="text-[11px] font-mono uppercase text-sage-700">New Average Price</div>
            <div className="text-2xl font-extrabold font-mono text-sage-800 mt-1">
              {formatINR(calc.avgPrice, 2)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase text-charcoal-500">Total Shares</div>
              <div className="text-xl font-extrabold font-mono text-charcoal-900">
                {calc.totalShares.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-mono uppercase text-charcoal-500">Total Invested</div>
              <div className="text-xl font-extrabold font-mono text-charcoal-900">
                {formatINR(calc.totalInvested, 2)}
              </div>
            </div>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              calc.unrealizedPnl >= 0
                ? 'bg-sage-50 border-sage-200'
                : 'bg-terracotta-50 border-terracotta-200'
            }`}
          >
            <div className="text-[11px] font-mono uppercase text-charcoal-600">
              Unrealized P&amp;L at CMP
            </div>
            <div
              className={`text-xl font-extrabold font-mono mt-1 ${
                calc.unrealizedPnl >= 0 ? 'text-sage-800' : 'text-terracotta-700'
              }`}
            >
              {formatINR(calc.unrealizedPnl, 2)} ({calc.pnlPct >= 0 ? '+' : ''}
              {calc.pnlPct.toFixed(2)}%)
            </div>
            <div className="text-xs font-mono text-charcoal-600 mt-1">
              {calc.moveToBreakevenPct > 0
                ? `Needs +${calc.moveToBreakevenPct.toFixed(2)}% move from CMP to break even`
                : 'Already at or above breakeven price!'}
            </div>
          </div>
        </div>
      </ToolPanel>
    </div>
  );
}
