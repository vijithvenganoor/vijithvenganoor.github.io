'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { TrendingUp, ArrowUpRight, AlertCircle } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { formatINR } from '@/lib/toolUtils';

export default function PositionSizeCalculatorTool() {
  const [capital, setCapital] = useState(500000);
  const [riskPct, setRiskPct] = useState(1.5);
  const [entryPrice, setEntryPrice] = useState(480);
  const [stopLoss, setStopLoss] = useState(456);
  const [targetPrice, setTargetPrice] = useState(540);

  const calc = useMemo(() => {
    const isLong = entryPrice >= stopLoss;
    const riskPerShare = Math.abs(entryPrice - stopLoss);
    const maxRiskAmount = Math.max(0, capital) * (Math.max(0, riskPct) / 100);
    const shares = riskPerShare > 0 ? Math.floor(maxRiskAmount / riskPerShare) : 0;
    const positionValue = shares * Math.max(0, entryPrice);
    const capitalPct = capital > 0 ? (positionValue / capital) * 100 : 0;
    const actualRisk = shares * riskPerShare;
    const rewardPerShare = isLong
      ? Math.max(0, targetPrice - entryPrice)
      : Math.max(0, entryPrice - targetPrice);
    const rrRatio = riskPerShare > 0 ? rewardPerShare / riskPerShare : 0;
    const potentialProfit = shares * rewardPerShare;

    // Approximate Indian equity delivery statutory friction (~0.215% round trip + ₹15.93 DP)
    const estCharges = positionValue > 0 ? positionValue * 0.00215 + 15.93 : 0;
    const breakevenPrice =
      shares > 0
        ? isLong
          ? entryPrice + estCharges / shares
          : entryPrice - estCharges / shares
        : entryPrice;
    const slBreakevenMovePct =
      stopLoss > 0 ? (Math.abs(entryPrice - stopLoss) / stopLoss) * 100 : 0;

    return {
      isLong,
      riskPerShare,
      maxRiskAmount,
      shares,
      positionValue,
      capitalPct,
      actualRisk,
      rewardPerShare,
      rrRatio,
      potentialProfit,
      estCharges,
      breakevenPrice,
      slBreakevenMovePct,
    };
  }, [capital, riskPct, entryPrice, stopLoss, targetPrice]);

  const summary = [
    `Direction: ${calc.isLong ? 'LONG' : 'SHORT'} | Capital: ${formatINR(capital)} | Risk: ${riskPct}% (${formatINR(calc.maxRiskAmount)})`,
    `Entry: ${formatINR(entryPrice, 2)} | Stop-Loss: ${formatINR(stopLoss, 2)} | Target: ${formatINR(targetPrice, 2)}`,
    `Position Size: ${calc.shares} shares (${formatINR(calc.positionValue, 2)}, ${calc.capitalPct.toFixed(1)}% of capital)`,
    `Risk/Reward: 1 : ${calc.rrRatio.toFixed(2)} | Potential Profit: ${formatINR(calc.potentialProfit, 2)}`,
    `Breakeven (incl. est. delivery charges): ${formatINR(calc.breakevenPrice, 2)}`,
  ].join('\n');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inputs */}
        <ToolPanel className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
              Risk &amp; Trade Setup
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                calc.isLong ? 'bg-sage-100 text-sage-800' : 'bg-terracotta-100 text-terracotta-700'
              }`}
            >
              {calc.isLong ? 'LONG SETUP' : 'SHORT SETUP'}
            </span>
          </div>

          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-mono font-semibold text-charcoal-700">
                Trading Capital (₹)
              </span>
              <input
                type="number"
                min={0}
                value={capital}
                onChange={(e) => setCapital(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="font-semibold text-charcoal-700">Risk per Trade (%)</span>
                <span className="font-bold text-terracotta-600">
                  {riskPct}% ({formatINR(calc.maxRiskAmount)})
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={5}
                step={0.25}
                value={riskPct}
                onChange={(e) => setRiskPct(Number(e.target.value))}
                className="w-full accent-terracotta-600"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-mono font-semibold text-charcoal-700">
                  Entry Price (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-mono font-semibold text-charcoal-700">
                  Stop-Loss Price (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-mono font-semibold text-charcoal-700">
                  Target Price (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.05"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm"
                />
              </label>
            </div>
          </div>

          {calc.riskPerShare === 0 && (
            <div className="p-3 rounded-xl bg-terracotta-50 border border-terracotta-500/40 text-xs font-mono text-terracotta-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Entry price and Stop-Loss cannot be equal.</span>
            </div>
          )}
        </ToolPanel>

        {/* Results */}
        <ToolPanel className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
              Optimal Position Sizing
            </h2>
            <CopyButton text={summary} label="Copy Plan" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-sage-50 border border-sage-200">
              <div className="text-[11px] font-mono uppercase text-sage-700">Share Quantity</div>
              <div className="text-2xl font-extrabold font-mono text-sage-800 mt-1">
                {calc.shares.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] font-mono text-charcoal-600 mt-0.5">
                Risk/share: {formatINR(calc.riskPerShare, 2)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300">
              <div className="text-[11px] font-mono uppercase text-charcoal-500">Position Value</div>
              <div className="text-xl font-extrabold font-mono text-charcoal-900 mt-1">
                {formatINR(calc.positionValue)}
              </div>
              <div className="text-[11px] font-mono text-charcoal-500 mt-0.5">
                {calc.capitalPct.toFixed(1)}% of capital
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-terracotta-50 border border-terracotta-200">
              <div className="text-[11px] font-mono uppercase text-terracotta-700">
                Risk : Reward
              </div>
              <div className="text-2xl font-extrabold font-mono text-terracotta-700 mt-1">
                1 : {calc.rrRatio.toFixed(2)}
              </div>
              <div className="text-[11px] font-mono text-charcoal-600 mt-0.5">
                Reward: {formatINR(calc.potentialProfit)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-parchment-300 bg-parchment-100/70 overflow-hidden">
            <table className="w-full text-xs font-mono">
              <tbody className="divide-y divide-parchment-200">
                {[
                  ['Max Capital at Risk', formatINR(calc.actualRisk, 2)],
                  ['Expected Profit at Target', formatINR(calc.potentialProfit, 2)],
                  ['Est. Delivery Charges (STT + Stamp + DP)', formatINR(calc.estCharges, 2)],
                  ['Breakeven Price (incl. est. charges)', formatINR(calc.breakevenPrice, 2)],
                  ['Recovery Move if Stopped Out', `+${calc.slBreakevenMovePct.toFixed(2)}%`],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td className="px-4 py-2.5 text-charcoal-600">{k}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-charcoal-900">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ToolPanel>
      </div>

      {/* Subtle SwingHarvest SaaS Banner */}
      <div className="rounded-2xl p-4 sm:p-5 border border-terracotta-200/80 bg-gradient-to-r from-parchment-50 via-terracotta-50/40 to-sage-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-glass">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-terracotta-600 text-parchment-50 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-terracotta-700">
              Built for Indian Swing Traders • SwingHarvest
            </div>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
              Need automated FIFO tradebook parsing, STCG/LTCG tax analytics &amp; tax-loss harvesting across Zerodha, Groww, or Upstox?
            </p>
          </div>
        </div>
        <Link
          href="/#products"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 dark:text-[#141210] text-xs font-mono font-semibold transition-colors shrink-0 w-fit"
        >
          <span>Explore SwingHarvest</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
