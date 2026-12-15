'use client';

import React, { useState, useMemo } from 'react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { formatINR } from '@/lib/toolUtils';

export default function SwingTradeCalculatorTool() {
  const [buyPrice, setBuyPrice] = useState(450);
  const [sellPrice, setSellPrice] = useState(512);
  const [quantity, setQuantity] = useState(100);
  const [exchange, setExchange] = useState<'NSE' | 'BSE'>('NSE');
  const [brokeragePerOrder, setBrokeragePerOrder] = useState(0);
  const [dpCharge, setDpCharge] = useState(15.93);
  const [taxRate, setTaxRate] = useState<20 | 12.5 | 0>(20);

  const calc = useMemo(() => {
    const buyVal = Math.max(0, buyPrice) * Math.max(0, quantity);
    const sellVal = Math.max(0, sellPrice) * Math.max(0, quantity);
    const turnover = buyVal + sellVal;
    const grossPnl = sellVal - buyVal;
    const grossPct = buyVal > 0 ? (grossPnl / buyVal) * 100 : 0;

    // Indian Equity Delivery statutory estimates
    const brokerage = buyVal > 0 && sellVal > 0 ? brokeragePerOrder * 2 : 0;
    const stt = Math.round(turnover * 0.001); // 0.1% on buy + sell delivery
    const exchRate = exchange === 'NSE' ? 0.0000297 : 0.0000375;
    const exchangeTxn = turnover * exchRate;
    const sebi = turnover * 0.000001;
    const stampDuty = Math.round(buyVal * 0.00015); // 0.015% on buy value
    const dp = sellVal > 0 ? dpCharge : 0;
    const gst = (brokerage + exchangeTxn + sebi) * 0.18;

    const totalCharges = brokerage + stt + exchangeTxn + sebi + stampDuty + dp + gst;
    const netBeforeTax = grossPnl - totalCharges;
    const estimatedTax = netBeforeTax > 0 ? netBeforeTax * (taxRate / 100) : 0;
    const postTaxProfit = netBeforeTax - estimatedTax;
    const netReturnPct = buyVal > 0 ? (postTaxProfit / buyVal) * 100 : 0;
    const breakeven = quantity > 0 ? (buyVal + totalCharges) / quantity : 0;

    return {
      buyVal,
      sellVal,
      grossPnl,
      grossPct,
      brokerage,
      stt,
      exchangeTxn,
      sebi,
      stampDuty,
      dp,
      gst,
      totalCharges,
      netBeforeTax,
      estimatedTax,
      postTaxProfit,
      netReturnPct,
      breakeven,
    };
  }, [buyPrice, sellPrice, quantity, exchange, brokeragePerOrder, dpCharge, taxRate]);

  const summary = [
    `Buy: ${formatINR(buyPrice, 2)} x ${quantity} = ${formatINR(calc.buyVal, 2)}`,
    `Sell: ${formatINR(sellPrice, 2)} x ${quantity} = ${formatINR(calc.sellVal, 2)}`,
    `Gross P&L: ${formatINR(calc.grossPnl, 2)} (${calc.grossPct.toFixed(2)}%)`,
    `Est. Charges (STT + Exch + Stamp + DP + GST): ${formatINR(calc.totalCharges, 2)}`,
    `Net P&L (pre-tax): ${formatINR(calc.netBeforeTax, 2)}`,
    `Est. Tax (${taxRate}%): ${formatINR(calc.estimatedTax, 2)}`,
    `Post-Tax Net Profit: ${formatINR(calc.postTaxProfit, 2)} (${calc.netReturnPct.toFixed(2)}%)`,
  ].join('\n');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Inputs */}
      <ToolPanel className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            Trade Parameters
          </h2>
          <div className="flex gap-1.5">
            {(['NSE', 'BSE'] as const).map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setExchange(ex)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${
                  exchange === ex
                    ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                    : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Buy Price (₹)</span>
            <input
              type="number"
              min={0}
              step="0.05"
              value={buyPrice}
              onChange={(e) => setBuyPrice(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Sell Price (₹)</span>
            <input
              type="number"
              min={0}
              step="0.05"
              value={sellPrice}
              onChange={(e) => setSellPrice(Number(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-mono font-semibold text-charcoal-700">Quantity (Shares)</span>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-parchment-300">
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">Brokerage / Order (₹)</span>
            <input
              type="number"
              min={0}
              value={brokeragePerOrder}
              onChange={(e) => setBrokeragePerOrder(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">DP Charge (₹)</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={dpCharge}
              onChange={(e) => setDpCharge(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-parchment-300">
          <span className="text-xs font-mono font-semibold text-charcoal-700 block">
            Capital Gains Tax Slab
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { rate: 20, label: 'STCG 20%' },
                { rate: 12.5, label: 'LTCG 12.5%' },
                { rate: 0, label: 'Pre-Tax 0%' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.rate}
                type="button"
                onClick={() => setTaxRate(opt.rate)}
                className={`py-1.5 rounded-xl text-xs font-mono font-semibold border ${
                  taxRate === opt.rate
                    ? 'bg-sage-700 text-parchment-50 border-sage-700'
                    : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </ToolPanel>

      {/* Output Breakdown */}
      <ToolPanel className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-charcoal-800">
            P&amp;L &amp; Statutory Charges Breakdown
          </h2>
          <CopyButton text={summary} label="Copy Summary" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300">
            <div className="text-[11px] font-mono text-charcoal-500 uppercase">Gross P&amp;L</div>
            <div
              className={`text-xl font-extrabold font-mono mt-1 ${
                calc.grossPnl >= 0 ? 'text-sage-700' : 'text-terracotta-600'
              }`}
            >
              {formatINR(calc.grossPnl, 2)}
            </div>
            <div className="text-xs font-mono text-charcoal-500 mt-0.5">
              {calc.grossPct >= 0 ? '+' : ''}
              {calc.grossPct.toFixed(2)}%
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-parchment-100 border border-parchment-300">
            <div className="text-[11px] font-mono text-charcoal-500 uppercase">Total Charges</div>
            <div className="text-xl font-extrabold font-mono text-charcoal-900 mt-1">
              {formatINR(calc.totalCharges, 2)}
            </div>
            <div className="text-xs font-mono text-charcoal-500 mt-0.5">
              Breakeven: {formatINR(calc.breakeven, 2)}
            </div>
          </div>

          <div
            className={`p-4 rounded-2xl border ${
              calc.postTaxProfit >= 0
                ? 'bg-sage-50 border-sage-200'
                : 'bg-terracotta-50 border-terracotta-200'
            }`}
          >
            <div className="text-[11px] font-mono text-charcoal-600 uppercase">
              Net Post-Tax Profit
            </div>
            <div
              className={`text-xl font-extrabold font-mono mt-1 ${
                calc.postTaxProfit >= 0 ? 'text-sage-800' : 'text-terracotta-700'
              }`}
            >
              {formatINR(calc.postTaxProfit, 2)}
            </div>
            <div className="text-xs font-mono text-charcoal-600 mt-0.5">
              Net ROI: {calc.netReturnPct >= 0 ? '+' : ''}
              {calc.netReturnPct.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="rounded-2xl border border-parchment-300 overflow-hidden bg-parchment-100/70">
          <table className="w-full text-xs font-mono">
            <tbody className="divide-y divide-parchment-200">
              {[
                ['Buy Value', formatINR(calc.buyVal, 2)],
                ['Sell Value', formatINR(calc.sellVal, 2)],
                ['Brokerage (2 legs)', formatINR(calc.brokerage, 2)],
                ['STT (0.1% Delivery)', formatINR(calc.stt, 2)],
                [`Exchange Txn (${exchange})`, formatINR(calc.exchangeTxn, 2)],
                ['SEBI Turnover Charge', formatINR(calc.sebi, 2)],
                ['Stamp Duty (Buy 0.015%)', formatINR(calc.stampDuty, 2)],
                ['DP Charges (Sell)', formatINR(calc.dp, 2)],
                ['GST (18% on Brok + Exch + SEBI)', formatINR(calc.gst, 2)],
                ['Net P&L (Before Tax)', formatINR(calc.netBeforeTax, 2)],
                [`Estimated Tax (${taxRate}%)`, formatINR(calc.estimatedTax, 2)],
              ].map(([label, val]) => (
                <tr key={label}>
                  <td className="px-4 py-2 text-charcoal-600">{label}</td>
                  <td className="px-4 py-2 text-right font-semibold text-charcoal-900">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </div>
  );
}
