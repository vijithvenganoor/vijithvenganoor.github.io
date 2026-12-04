'use client';

import React, { useState, useMemo, useRef } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Plus, Trash2, Download, Upload } from 'lucide-react';
import { ToolPanel } from '../ToolUI';
import { downloadBlob } from '@/lib/toolUtils';

type Currency = 'INR' | 'USD' | 'EUR';

interface LineItem {
  id: number;
  desc: string;
  qty: number;
  rate: number;
}

const CURRENCY_UI: Record<Currency, { symbol: string; pdfCode: string }> = {
  INR: { symbol: '₹', pdfCode: 'INR ' },
  USD: { symbol: '$', pdfCode: '$' },
  EUR: { symbol: '€', pdfCode: 'EUR ' },
};

export default function InvoiceGeneratorTool() {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-001');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sellerName, setSellerName] = useState('Vijith V S Studio');
  const [sellerAddress, setSellerAddress] = useState('Kochi, Kerala, India\nvijithvs92@gmail.com');
  const [clientName, setClientName] = useState('Acme WealthTech Pvt Ltd');
  const [clientAddress, setClientAddress] = useState('Bengaluru, Karnataka, India');
  const [taxPct, setTaxPct] = useState(18);
  const [discountPct, setDiscountPct] = useState(0);
  const [notes, setNotes] = useState('Thank you for your business. Payable within 14 days.');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, desc: 'Architecture Consulting & .NET API Review', qty: 10, rate: 4500 },
    { id: 2, desc: 'Next.js Frontend Performance Audit', qty: 1, rate: 25000 },
  ]);
  const [exporting, setExporting] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + Math.max(0, it.qty) * Math.max(0, it.rate), 0);
    const discount = subtotal * (Math.max(0, discountPct) / 100);
    const taxable = subtotal - discount;
    const tax = taxable * (Math.max(0, taxPct) / 100);
    const grandTotal = taxable + tax;
    return { subtotal, discount, tax, grandTotal };
  }, [items, taxPct, discountPct]);

  const fmtUi = (n: number) =>
    `${CURRENCY_UI[currency].symbol}${n.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const fmtPdf = (n: number) =>
    `${CURRENCY_UI[currency].pdfCode}${n.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(f);
    e.target.value = '';
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    try {
      const pdf = await PDFDocument.create();
      const page = pdf.addPage([595.28, 841.89]); // A4
      const { width, height } = page.getSize();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

      // Header bar
      let cursorY = height - 54;

      if (logoDataUrl) {
        try {
          const imgBytes = await fetch(logoDataUrl).then((r) => r.arrayBuffer());
          const img = logoDataUrl.includes('image/png')
            ? await pdf.embedPng(imgBytes)
            : await pdf.embedJpg(imgBytes);
          const h = 44;
          const w = (img.width / img.height) * h;
          page.drawImage(img, { x: 48, y: cursorY - 24, width: Math.min(120, w), height: h });
        } catch {
          // ignore incompatible logo encoding
        }
      }

      page.drawText('INVOICE', { x: width - 160, y: cursorY, size: 22, font: bold, color: rgb(0.78, 0.35, 0.2) });
      page.drawText(`#${invoiceNo}`, { x: width - 160, y: cursorY - 18, size: 10, font, color: rgb(0.3, 0.3, 0.35) });
      page.drawText(`Date: ${invoiceDate}`, { x: width - 160, y: cursorY - 32, size: 10, font, color: rgb(0.3, 0.3, 0.35) });

      cursorY -= 72;
      page.drawText('FROM', { x: 48, y: cursorY, size: 9, font: bold, color: rgb(0.45, 0.45, 0.5) });
      page.drawText('BILL TO', { x: 320, y: cursorY, size: 9, font: bold, color: rgb(0.45, 0.45, 0.5) });

      cursorY -= 15;
      page.drawText(sellerName || 'Seller', { x: 48, y: cursorY, size: 11, font: bold, color: rgb(0.1, 0.1, 0.12) });
      page.drawText(clientName || 'Client', { x: 320, y: cursorY, size: 11, font: bold, color: rgb(0.1, 0.1, 0.12) });

      sellerAddress.split('\n').forEach((line, i) => {
        page.drawText(line.slice(0, 48), { x: 48, y: cursorY - 14 * (i + 1), size: 9, font, color: rgb(0.35, 0.35, 0.4) });
      });
      clientAddress.split('\n').forEach((line, i) => {
        page.drawText(line.slice(0, 48), { x: 320, y: cursorY - 14 * (i + 1), size: 9, font, color: rgb(0.35, 0.35, 0.4) });
      });

      cursorY -= 76;
      // Table header
      page.drawRectangle({ x: 48, y: cursorY - 6, width: width - 96, height: 22, color: rgb(0.95, 0.93, 0.89) });
      page.drawText('Description', { x: 56, y: cursorY, size: 9, font: bold });
      page.drawText('Qty', { x: 340, y: cursorY, size: 9, font: bold });
      page.drawText('Rate', { x: 395, y: cursorY, size: 9, font: bold });
      page.drawText('Amount', { x: 480, y: cursorY, size: 9, font: bold });

      cursorY -= 24;
      items.forEach((it) => {
        const amt = Math.max(0, it.qty) * Math.max(0, it.rate);
        page.drawText((it.desc || 'Item').slice(0, 52), { x: 56, y: cursorY, size: 9.5, font });
        page.drawText(String(it.qty), { x: 340, y: cursorY, size: 9.5, font });
        page.drawText(fmtPdf(it.rate), { x: 395, y: cursorY, size: 9.5, font });
        page.drawText(fmtPdf(amt), { x: 480, y: cursorY, size: 9.5, font: bold });
        cursorY -= 20;
      });

      cursorY -= 16;
      const summaryX = 360;
      page.drawText(`Subtotal: ${fmtPdf(totals.subtotal)}`, { x: summaryX, y: cursorY, size: 10, font });
      if (totals.discount > 0) {
        cursorY -= 16;
        page.drawText(`Discount (${discountPct}%): -${fmtPdf(totals.discount)}`, { x: summaryX, y: cursorY, size: 10, font });
      }
      cursorY -= 16;
      page.drawText(`Tax / GST (${taxPct}%): ${fmtPdf(totals.tax)}`, { x: summaryX, y: cursorY, size: 10, font });
      cursorY -= 22;
      page.drawText(`Total: ${fmtPdf(totals.grandTotal)}`, { x: summaryX, y: cursorY, size: 13, font: bold, color: rgb(0.23, 0.35, 0.25) });

      if (notes.trim()) {
        page.drawText(notes.trim().slice(0, 95), { x: 48, y: 58, size: 9, font, color: rgb(0.4, 0.4, 0.45) });
      }

      const bytes = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), `${invoiceNo || 'invoice'}.pdf`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Editor */}
      <ToolPanel className="lg:col-span-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['INR', 'USD', 'EUR'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-3 py-1 rounded-xl text-xs font-mono font-bold border ${
                  currency === c
                    ? 'bg-charcoal-900 text-parchment-50 border-charcoal-900'
                    : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                }`}
              >
                {CURRENCY_UI[c].symbol} {c}
              </button>
            ))}
          </div>

          <input ref={logoInputRef} type="file" accept="image/png,image/jpeg" onChange={handleLogoUpload} className="hidden" />
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-parchment-200 hover:bg-parchment-300 text-xs font-mono font-semibold"
          >
            <Upload className="w-3.5 h-3.5 text-terracotta-600" />
            {logoDataUrl ? 'Change Logo' : 'Upload Logo'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">Invoice #</span>
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">Date</span>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold text-charcoal-600">From (Seller)</span>
            <input
              type="text"
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-semibold"
            />
            <textarea
              rows={2}
              value={sellerAddress}
              onChange={(e) => setSellerAddress(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono font-bold text-charcoal-600">Bill To (Client)</span>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-semibold"
            />
            <textarea
              rows={2}
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="space-y-2 pt-2 border-t border-parchment-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-charcoal-700">Line Items</span>
            <button
              type="button"
              onClick={() =>
                setItems((prev) => [...prev, { id: Date.now(), desc: 'New Item', qty: 1, rate: 1000 }])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sage-700 text-parchment-50 text-xs font-mono font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Item
            </button>
          </div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={it.desc}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, desc: e.target.value } : x))
                  )
                }
                className="col-span-6 px-2.5 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs"
              />
              <input
                type="number"
                min={1}
                value={it.qty}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, qty: Number(e.target.value) || 0 } : x))
                  )
                }
                className="col-span-2 px-2 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
              <input
                type="number"
                min={0}
                value={it.rate}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, rate: Number(e.target.value) || 0 } : x))
                  )
                }
                className="col-span-3 px-2 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
              />
              <button
                type="button"
                disabled={items.length <= 1}
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                className="col-span-1 text-charcoal-400 hover:text-terracotta-600 disabled:opacity-30"
                aria-label="Remove line item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-parchment-300">
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">GST / Tax (%)</span>
            <input
              type="number"
              min={0}
              max={50}
              value={taxPct}
              onChange={(e) => setTaxPct(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-[11px] font-mono text-charcoal-600">Discount (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              value={discountPct}
              onChange={(e) => setDiscountPct(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs"
            />
          </label>
        </div>
      </ToolPanel>

      {/* Live Print Preview + PDF Download */}
      <ToolPanel className="lg:col-span-6 flex flex-col justify-between gap-4">
        <div className="rounded-2xl bg-white border border-parchment-300 p-5 sm:p-6 space-y-5 shadow-sm text-charcoal-900">
          <div className="flex items-start justify-between gap-4">
            {logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoDataUrl} alt="Seller logo" className="h-11 w-auto object-contain" />
            ) : (
              <div className="font-serif italic text-xl font-bold text-charcoal-900">
                {sellerName}
              </div>
            )}
            <div className="text-right font-mono">
              <div className="text-lg font-extrabold text-terracotta-600">INVOICE</div>
              <div className="text-xs text-charcoal-600">#{invoiceNo}</div>
              <div className="text-[11px] text-charcoal-500">{invoiceDate}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs border-y border-parchment-200 py-3">
            <div>
              <div className="font-mono text-[10px] uppercase text-charcoal-400 font-bold">From</div>
              <div className="font-bold">{sellerName}</div>
              <div className="text-charcoal-600 whitespace-pre-line">{sellerAddress}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-charcoal-400 font-bold">Bill To</div>
              <div className="font-bold">{clientName}</div>
              <div className="text-charcoal-600 whitespace-pre-line">{clientAddress}</div>
            </div>
          </div>

          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-parchment-300 font-mono text-[11px] text-charcoal-500 text-left">
                <th className="py-1.5">Description</th>
                <th className="py-1.5 text-right">Qty</th>
                <th className="py-1.5 text-right">Rate</th>
                <th className="py-1.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-200">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2 pr-2">{it.desc}</td>
                  <td className="py-2 text-right font-mono">{it.qty}</td>
                  <td className="py-2 text-right font-mono">{fmtUi(it.rate)}</td>
                  <td className="py-2 text-right font-mono font-bold">{fmtUi(it.qty * it.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-56 space-y-1 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-charcoal-500">Subtotal</span>
                <span>{fmtUi(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-terracotta-600">
                  <span>Discount ({discountPct}%)</span>
                  <span>-{fmtUi(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-charcoal-500">Tax ({taxPct}%)</span>
                <span>{fmtUi(totals.tax)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-parchment-300 text-sm font-extrabold text-sage-800">
                <span>Total</span>
                <span>{fmtUi(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-[11px] text-charcoal-500 border-t border-parchment-200 pt-2 bg-transparent focus:outline-none"
          />
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={handleDownloadPdf}
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-charcoal-900 hover:bg-terracotta-600 text-parchment-50 text-xs font-mono font-bold transition-colors shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'Rendering PDF...' : 'Download PDF Invoice'}</span>
        </button>
      </ToolPanel>
    </div>
  );
}
