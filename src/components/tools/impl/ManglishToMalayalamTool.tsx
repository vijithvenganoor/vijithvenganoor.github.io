'use client';

import React, { useState, useMemo } from 'react';
import { Sparkles, Download } from 'lucide-react';
import { CopyButton, ToolPanel } from '../ToolUI';
import { downloadTextFile } from '@/lib/toolUtils';

// Independent vowels and dependent vowel signs (matras)
const VOWELS: [string, string, string][] = [
  ['aa', 'ആ', 'ാ'],
  ['ee', 'ഈ', 'ീ'],
  ['ii', 'ഈ', 'ീ'],
  ['oo', 'ഊ', 'ൂ'],
  ['uu', 'ഊ', 'ൂ'],
  ['ai', 'ഐ', 'ൈ'],
  ['au', 'ഔ', 'ൗ'],
  ['ou', 'ഔ', 'ൗ'],
  ['ae', 'ഏ', 'േ'],
  ['R', 'ഋ', 'ൃ'],
  ['A', 'ആ', 'ാ'],
  ['I', 'ഈ', 'ീ'],
  ['U', 'ഊ', 'ൂ'],
  ['E', 'ഏ', 'േ'],
  ['O', 'ഓ', 'ോ'],
  ['a', 'അ', ''],
  ['i', 'ഇ', 'ി'],
  ['u', 'ഉ', 'ു'],
  ['e', 'എ', 'െ'],
  ['o', 'ഒ', 'ൊ'],
];

// Consonants sorted longest-first for greedy phonetic matching
const CONSONANTS: [string, string][] = [
  ['ksh', 'ക്ഷ'],
  ['nj', 'ഞ'],
  ['ng', 'ങ്ങ'],
  ['nk', 'ങ്ക'],
  ['nt', 'ന്റ'],
  ['nd', 'ന്ദ'],
  ['mp', 'മ്പ'],
  ['chh', 'ഛ'],
  ['ch', 'ച'],
  ['kh', 'ഖ'],
  ['gh', 'ഘ'],
  ['jh', 'ഝ'],
  ['Th', 'ഠ'],
  ['Dh', 'ഢ'],
  ['thh', 'ഥ'],
  ['th', 'ത'],
  ['dh', 'ധ'],
  ['ph', 'ഫ'],
  ['bh', 'ഭ'],
  ['sh', 'ശ'],
  ['Sh', 'ഷ'],
  ['zh', 'ഴ'],
  ['rr', 'റ'],
  ['k', 'ക'],
  ['g', 'ഗ'],
  ['c', 'ച'],
  ['j', 'ജ'],
  ['T', 'ട'],
  ['D', 'ഡ'],
  ['N', 'ണ'],
  ['t', 'ട'],
  ['d', 'ദ'],
  ['n', 'ന'],
  ['p', 'പ'],
  ['f', 'ഫ'],
  ['b', 'ബ'],
  ['m', 'മ'],
  ['y', 'യ'],
  ['r', 'ര'],
  ['R', 'റ'],
  ['l', 'ല'],
  ['L', 'ള'],
  ['v', 'വ'],
  ['w', 'വ'],
  ['s', 'സ'],
  ['S', 'ഷ'],
  ['h', 'ഹ'],
];

const CHILLU_AT_END: Record<string, string> = {
  n: 'ൻ',
  N: 'ൺ',
  r: 'ർ',
  l: 'ൽ',
  L: 'ൾ',
  m: 'ം',
};

const VIRAMA = '്';

function transliterateWord(word: string): string {
  let out = '';
  let i = 0;
  let lastWasConsonant = false;

  while (i < word.length) {
    // Word-final chillu or anusvara shortcut (n, r, l, m at word end)
    if (i === word.length - 1 && word[i] in CHILLU_AT_END && !lastWasConsonant) {
      out += CHILLU_AT_END[word[i]];
      i++;
      lastWasConsonant = false;
      continue;
    }

    // Special anusvara 'm' before consonant or at end after vowel
    if (
      word[i] === 'm' &&
      !lastWasConsonant &&
      (i === word.length - 1 || !/[aeiouAEIOU]/.test(word[i + 1]))
    ) {
      out += 'ം';
      i++;
      lastWasConsonant = false;
      continue;
    }

    // Try vowel match
    let matchedVowel = false;
    for (const [eng, indep, matra] of VOWELS) {
      if (word.startsWith(eng, i)) {
        if (lastWasConsonant) {
          out += matra;
        } else {
          out += indep;
        }
        i += eng.length;
        lastWasConsonant = false;
        matchedVowel = true;
        break;
      }
    }
    if (matchedVowel) continue;

    // Try consonant match
    let matchedCons = false;
    for (const [eng, mal] of CONSONANTS) {
      if (word.startsWith(eng, i)) {
        if (lastWasConsonant) {
          out += VIRAMA;
        }
        out += mal;
        i += eng.length;
        lastWasConsonant = true;
        matchedCons = true;
        break;
      }
    }
    if (matchedCons) continue;

    // Non-matching char (digits/punctuation)
    if (lastWasConsonant) {
      out += VIRAMA;
      lastWasConsonant = false;
    }
    out += word[i];
    i++;
  }

  if (lastWasConsonant) {
    out += VIRAMA;
  }
  return out;
}

function transliterateManglish(text: string): string {
  return text
    .split(/(\s+|[.,!?;:"'()\-]+)/)
    .map((token) => (/^[a-zA-Z]+$/.test(token) ? transliterateWord(token) : token))
    .join('');
}

const SAMPLES = [
  { label: 'Greeting', text: 'namaskaram, enthanu vishesham?' },
  { label: 'Kochi', text: 'kochi nammude sundaramaaya nagaram aanu.' },
  { label: 'Malayalam', text: 'malayalam bhasha valare madhuram aanu!' },
];

export default function ManglishToMalayalamTool() {
  const [manglish, setManglish] = useState(
    'namaskaram! kochi nammude sundaramaaya nagaram aanu.\nmalayalam unicode typing offline.'
  );

  const malayalam = useMemo(() => transliterateManglish(manglish), [manglish]);

  return (
    <div className="space-y-4">
      <ToolPanel className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-charcoal-500">Samples:</span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setManglish(s.text)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-parchment-200/80 hover:bg-terracotta-50 hover:text-terracotta-700 border border-parchment-300"
            >
              <Sparkles className="w-3 h-3 text-terracotta-600" />
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={malayalam} label="Copy മലയാളം" />
          <button
            type="button"
            disabled={!malayalam}
            onClick={() => downloadTextFile(malayalam, 'malayalam.txt')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-sage-700 text-parchment-50 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            .txt
          </button>
        </div>
      </ToolPanel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ToolPanel className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-charcoal-600">
            <span className="font-bold uppercase tracking-wider">Manglish Input (English Script)</span>
            <button type="button" onClick={() => setManglish('')} className="hover:text-terracotta-600">
              Clear
            </button>
          </div>
          <textarea
            value={manglish}
            onChange={(e) => setManglish(e.target.value)}
            rows={10}
            placeholder="Type Manglish phonetically, e.g. namaskaram..."
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 font-mono text-sm text-charcoal-900 focus:outline-none focus:border-terracotta-600"
          />
        </ToolPanel>

        <ToolPanel className="space-y-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-sage-700">
            Unicode Malayalam Output (മലയാളം)
          </div>
          <textarea
            readOnly
            value={malayalam}
            rows={10}
            className="w-full p-3.5 rounded-xl bg-parchment-100 border border-parchment-300 text-lg leading-relaxed text-charcoal-900 focus:outline-none"
          />
        </ToolPanel>
      </div>

      {/* Phonetic Guide */}
      <ToolPanel className="space-y-2">
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-charcoal-600">
          Quick Phonetic Key Guide
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {[
            'aa → ആ',
            'ee/ii → ഈ',
            'oo/uu → ഊ',
            'ae/E → ഏ',
            'O → ഓ',
            'ch → ച',
            'th → ത',
            'T → ട',
            'N → ണ',
            'zh → ഴ',
            'nj → ഞ',
            'ng → ങ്ങ',
            'sh → ശ',
            'Sh → ഷ',
            'L → ള',
          ].map((tip) => (
            <span
              key={tip}
              className="px-2.5 py-1 rounded-lg bg-parchment-100 border border-parchment-300 text-charcoal-800"
            >
              {tip}
            </span>
          ))}
        </div>
      </ToolPanel>
    </div>
  );
}
