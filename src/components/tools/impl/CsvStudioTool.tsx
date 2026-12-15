'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Download, Sparkles, ArrowUpDown, BarChart3, Eraser, CopyCheck } from 'lucide-react';
import { CopyButton, DropZone, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';
import { useToolTransfer } from '@/context/ToolTransferContext';
import { useToolChain } from '../ToolShell';

const SAMPLE_CSV = `symbol,sector,quantity,buy_price,current_price
INFY,IT,120,1480,1625
TCS,IT,45,3820,4110
TATAMOTORS,Auto,150,910,875
HDFCBANK,Banking,80,1540,1710
INFY,IT,120,1480,1625
RELIANCE,Energy,60,2890,2980
SUNPHARMA,Pharma,95,,1740`;

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ''));
}

function serializeCsv(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((c) => (/[",\n\r]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c))
        .join(',')
    )
    .join('\n');
}

export default function CsvStudioTool() {
  const [rawCsv, setRawCsv] = useState(SAMPLE_CSV);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const [labelCol, setLabelCol] = useState(0);
  const [valueCol, setValueCol] = useState(2);

  const { consumeTransferPayload } = useToolTransfer();

  useEffect(() => {
    const payload = consumeTransferPayload();
    if (!payload) return;
    if (payload.type === 'text' && payload.text) {
      setRawCsv(payload.text);
    } else if (payload.type === 'file' && payload.files?.[0]) {
      payload.files[0].text().then((t) => setRawCsv(t)).catch(() => {});
    }
  }, [consumeTransferPayload]);

  const parsed = useMemo(() => {
    const all = parseCsv(rawCsv);
    const headers = all[0] ?? [];
    const body = all.slice(1).map((r) => headers.map((_, idx) => r[idx] ?? ''));
    return { headers, body };
  }, [rawCsv]);

  const profile = useMemo(() => {
    return parsed.headers.map((name, idx) => {
      const vals = parsed.body.map((r) => r[idx] ?? '');
      const nonEmpty = vals.filter((v) => v.trim() !== '');
      const missing = vals.length - nonEmpty.length;
      const numericCount = nonEmpty.filter((v) => !Number.isNaN(Number(v))).length;
      const type =
        nonEmpty.length === 0
          ? 'Empty'
          : numericCount === nonEmpty.length
          ? 'Number'
          : 'Text';
      const unique = new Set(nonEmpty).size;
      return { name, idx, type, missing, unique };
    });
  }, [parsed]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = parsed.body;
    if (q) {
      rows = rows.filter((r) => r.some((c) => c.toLowerCase().includes(q)));
    }
    if (sortCol !== null) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortCol] ?? '';
        const bv = b[sortCol] ?? '';
        const an = Number(av);
        const bn = Number(bv);
        let cmp = 0;
        if (av !== '' && bv !== '' && !Number.isNaN(an) && !Number.isNaN(bn)) {
          cmp = an - bn;
        } else {
          cmp = av.localeCompare(bv);
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [parsed.body, search, sortCol, sortDir]);

  const jsonOutput = useMemo(() => {
    const objects = parsed.body.map((row) =>
      Object.fromEntries(
        parsed.headers.map((h, i) => {
          const val = row[i] ?? '';
          const num = Number(val);
          return [h || `col_${i + 1}`, val !== '' && !Number.isNaN(num) ? num : val];
        })
      )
    );
    return JSON.stringify(objects, null, 2);
  }, [parsed]);

  useToolChain(
    [
      {
        label: 'Open JSON in JSON Formatter →',
        targetSlug: 'json-formatter',
        getPayload: () => ({ type: 'text', text: jsonOutput, detectedKind: 'JSON from CSV' }),
      },
      {
        label: 'Convert First Column to SQL →',
        targetSlug: 'list-to-sql',
        getPayload: () => ({
          type: 'text',
          text: parsed.body.map((r) => r[0] ?? '').filter(Boolean).join('\n'),
          detectedKind: 'Column List',
        }),
      },
    ],
    [jsonOutput, parsed.body]
  );

  const handleTrimWhitespace = () => {
    const cleaned = [
      parsed.headers.map((h) => h.trim()),
      ...parsed.body.map((r) => r.map((c) => c.trim())),
    ];
    setRawCsv(serializeCsv(cleaned));
  };

  const handleDeduplicate = () => {
    const seen = new Set<string>();
    const uniqueBody = parsed.body.filter((r) => {
      const key = JSON.stringify(r);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    setRawCsv(serializeCsv([parsed.headers, ...uniqueBody]));
  };

  const chartData = useMemo(() => {
    return filteredRows.slice(0, 14).map((r, i) => ({
      label: r[labelCol] || `Row ${i + 1}`,
      value: Math.max(0, Number(r[valueCol]) || 0),
    }));
  }, [filteredRows, labelCol, valueCol]);

  const maxChartVal = Math.max(1, ...chartData.map((d) => d.value));

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDeduplicate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-900"
          >
            <CopyCheck className="w-3.5 h-3.5 text-terracotta-600" />
            Remove Duplicates
          </button>
          <button
            type="button"
            onClick={handleTrimWhitespace}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200 hover:bg-parchment-300 text-charcoal-900"
          >
            <Eraser className="w-3.5 h-3.5 text-sage-700" />
            Trim Whitespace
          </button>
          <button
            type="button"
            onClick={() => setRawCsv(SAMPLE_CSV)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-100 border border-parchment-300 text-charcoal-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-terracotta-600" />
            Sample
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={jsonOutput} label="Copy JSON" />
          <button
            type="button"
            onClick={() => downloadTextFile(rawCsv, 'cleaned.csv', 'text/csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(jsonOutput, 'data.json', 'application/json')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-charcoal-900 text-parchment-50 dark:text-[#141210]"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-4">
          <DropZone
            accept=".csv,text/csv,text/plain"
            onFiles={async (files) => {
              if (files[0]) setRawCsv(await files[0].text());
            }}
            title="Drop a .csv file or edit raw CSV below"
            subtitle="Parsed & profiled 100% locally"
          />
          <ToolPanel className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
              Raw CSV ({parsed.body.length} rows × {parsed.headers.length} cols)
            </div>
            <textarea
              value={rawCsv}
              onChange={(e) => setRawCsv(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full p-3 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-xs text-charcoal-900 focus:outline-none focus:border-terracotta-600"
            />
          </ToolPanel>
        </div>

        {/* Column Profiler & Chart */}
        <ToolPanel className="lg:col-span-7 space-y-4">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
            Column Profiler
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {profile.map((col) => (
              <div
                key={col.idx}
                className="p-2.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono space-y-1"
              >
                <div className="font-bold text-charcoal-900 truncate">{col.name || `Col ${col.idx + 1}`}</div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="px-1.5 py-0.5 rounded bg-sage-100 text-sage-800 font-semibold">
                    {col.type}
                  </span>
                  <span className="text-charcoal-500">{col.unique} uniq</span>
                </div>
                {col.missing > 0 && (
                  <div className="text-[10px] text-terracotta-600 font-semibold">
                    {col.missing} missing
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Chart Visualizer */}
          <div className="pt-3 border-t border-parchment-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-charcoal-700">
                <BarChart3 className="w-4 h-4 text-terracotta-600" />
                <span>Chart Preview</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <select
                  value={labelCol}
                  onChange={(e) => setLabelCol(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg bg-parchment-100 border border-parchment-300"
                >
                  {parsed.headers.map((h, i) => (
                    <option key={i} value={i}>
                      X: {h}
                    </option>
                  ))}
                </select>
                <select
                  value={valueCol}
                  onChange={(e) => setValueCol(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg bg-parchment-100 border border-parchment-300"
                >
                  {parsed.headers.map((h, i) => (
                    <option key={i} value={i}>
                      Y: {h}
                    </option>
                  ))}
                </select>
                {(['bar', 'line'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setChartType(t)}
                    className={`px-2.5 py-1 rounded-lg uppercase font-bold border ${
                      chartType === t
                        ? 'bg-charcoal-900 text-parchment-50 dark:text-[#141210] border-charcoal-900'
                        : 'bg-parchment-100 border-parchment-300 text-charcoal-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-40 rounded-xl bg-parchment-100 border border-parchment-300 p-3 flex items-end gap-2 overflow-x-auto">
              {chartType === 'bar' ? (
                chartData.map((d, i) => (
                  <div key={i} className="flex-1 min-w-[26px] h-full flex flex-col justify-end items-center gap-1">
                    <div
                      className="w-full max-w-[32px] bg-terracotta-600 rounded-t-md transition-all"
                      style={{ height: `${Math.max(4, Math.round((d.value / maxChartVal) * 100))}%` }}
                      title={`${d.label}: ${d.value}`}
                    />
                    <span className="text-[9px] font-mono text-charcoal-600 truncate max-w-[44px]">
                      {d.label}
                    </span>
                  </div>
                ))
              ) : (
                <svg viewBox="0 0 400 120" className="w-full h-full">
                  <polyline
                    fill="none"
                    stroke="#C85A32"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    points={chartData
                      .map((d, i) => {
                        const x = chartData.length <= 1 ? 200 : (i / (chartData.length - 1)) * 380 + 10;
                        const y = 105 - (d.value / maxChartVal) * 90;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                  {chartData.map((d, i) => {
                    const x = chartData.length <= 1 ? 200 : (i / (chartData.length - 1)) * 380 + 10;
                    const y = 105 - (d.value / maxChartVal) * 90;
                    return <circle key={i} cx={x} cy={y} r="4" fill="#3A5A40" />;
                  })}
                </svg>
              )}
            </div>
          </div>
        </ToolPanel>
      </div>

      {/* Interactive Table */}
      <ToolPanel className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-700">
            Interactive Table ({filteredRows.length} rows)
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter rows..."
            className="w-full sm:w-64 px-3 py-1.5 rounded-xl bg-parchment-100 border border-parchment-300 text-xs font-mono"
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-parchment-300 bg-parchment-100/80 max-h-96">
          <table className="w-full text-xs font-mono border-collapse">
            <thead className="bg-parchment-200/90 sticky top-0">
              <tr>
                {parsed.headers.map((h, i) => (
                  <th
                    key={i}
                    onClick={() => {
                      if (sortCol === i) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
                      else {
                        setSortCol(i);
                        setSortDir('asc');
                      }
                    }}
                    className="py-2.5 px-3 text-left font-bold text-charcoal-900 cursor-pointer hover:bg-parchment-300/60 whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      {h || `Col ${i + 1}`}
                      <ArrowUpDown className="w-3 h-3 text-charcoal-500" />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-200">
              {filteredRows.map((row, ri) => (
                <tr key={ri} className="hover:bg-parchment-200/40">
                  {row.map((cell, ci) => (
                    <td key={ci} className="py-2 px-3 text-charcoal-800 whitespace-nowrap">
                      {cell === '' ? <span className="text-charcoal-400 italic">empty</span> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ToolPanel>
    </div>
  );
}
