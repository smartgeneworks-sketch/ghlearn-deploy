/**
 * Money in lesson text. "$3.4 trillion", "US$918 million", "GH₵2.50" are prices, not maths: maths typesetting and
 * speech both use notMath() so a pair of prices is never read as a $…$ formula, and moneyToSpeech() reads amounts
 * as words ("3.4 trillion dollars", "2 Ghana cedis 50 pesewas").
 */
const SMALL = /\b(and|or|to|per|each|for|of|the|in|is|at|from|than|thousand|million|billion|trillion|bn)\b/;
/** True when a $…$ candidate (inner text, plus the text before its opening $) is really money, not a formula. */
export function notMath(inner: string, before = ''): boolean {
  if (/[A-Za-z]$/.test(before) && /(US|GH|NZ|AU|CA|HK)$/.test(before)) return true; // "US$5 … $"
  if (/(US|GH)$/.test(inner)) return true; // "$5, or US$6": the closing $ belongs to the next price
  if (!/^\d/.test(inner) || /[\\^_{}=<>]/.test(inner)) return false; // maths markers: always a formula
  const plain = inner.replace(/\\[A-Za-z]+(\{[^{}]*\})?/g, ' ');
  return SMALL.test(plain) || /\b[A-Za-z]{3,}\b/.test(plain);
}
/** Inline $…$ spans that are real maths (start, end, inner), skipping money. */
export function inlineMathSpans(s: string): { start: number; end: number; inner: string }[] {
  const re = /\$(?!\s)([^$\n]{1,300}?)(?<!\s)\$(?!\d)/g; const out: { start: number; end: number; inner: string }[] = []; let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (s[m.index - 1] === '$' || s[m.index + m[0].length] === '$') { re.lastIndex = m.index + 1; continue; } // part of $$…$$
    if (notMath(m[1], s.slice(0, m.index))) { re.lastIndex = m.index + 1 + m[1].length; continue; }
    out.push({ start: m.index, end: m.index + m[0].length, inner: m[1] });
  }
  return out;
}
const SCALE = '(?:\\s?(thousand|million|billion|trillion|bn)\\b)?';
const DOLLAR = new RegExp(`(\\bUS\\s?\\$|\\$)\\s?(\\d[\\d,]*(?:\\.\\d+)?)(?![\\d$])${SCALE}`, 'g');
const CEDI = new RegExp(`(?:\\b[Gg][Hh]\\s?[₵¢]|\\bGH[Cc](?=\\s?\\d)|\\bGHS|\\bGhs|₵)\\s?(\\d[\\d,]*(?:\\.\\d+)?)(?![\\d])${SCALE}`, 'g');
const scaleWord = (x?: string) => (x ? ` ${x === 'bn' ? 'billion' : x}` : '');
function cedis(n: string, scale?: string) {
  if (scale) return `${n}${scaleWord(scale)} Ghana cedis`;
  const p = n.match(/^([\d,]+)\.(\d{2})$/);
  if (p) { const c = p[1].replace(/,/g, ''), pes = Number(p[2]); const cw = Number(c) === 0 ? '' : `${p[1]} Ghana ${c === '1' ? 'cedi' : 'cedis'}`;
    const pw = pes ? `${pes} ${pes === 1 ? 'pesewa' : 'pesewas'}` : ''; return [cw, pw].filter(Boolean).join(' ') || '0 Ghana cedis'; }
  return `${n} Ghana ${n === '1' ? 'cedi' : 'cedis'}`;
}
/** Prices -> words, outside real maths. */
export function moneyToSpeech(t: string): string {
  const s = String(t ?? ''); const keep = inlineMathSpans(s); const parts: string[] = []; let last = 0;
  const conv = (x: string) => x.replace(CEDI, (_m, n, sc) => cedis(n, sc))
    .replace(DOLLAR, (_m, cur: string, n: string, sc?: string) => `${n}${scaleWord(sc)} ${/US/.test(cur) ? 'US ' : ''}${n === '1' && !sc ? 'dollar' : 'dollars'}`);
  // Display maths ($$…$$) is left alone too.
  const disp = [...s.matchAll(/\$\$[\s\S]+?\$\$/g)].map((m) => ({ start: m.index!, end: m.index! + m[0].length }));
  for (const r of [...keep, ...disp].sort((a, b) => a.start - b.start)) { if (r.start < last) continue; parts.push(conv(s.slice(last, r.start)), s.slice(r.start, r.end)); last = r.end; }
  parts.push(conv(s.slice(last))); return parts.join('');
}

/** Cedi amounts -> words in text that has already had its maths turned into words (Listen), so "GH₵ 50" inside a
 * formula is read like a price: "50 Ghana cedis". Also reads amounts written before the unit ("600 GHS", "20 million GH₵"). */
export function cedisInSpokenText(t: string): string {
  // Maths speech writes a thousands separator as "5, 000" or "5 000"; join it again before reading the amount.
  let s = String(t ?? '').replace(/(\d),\s(?=\d{3}(?!\d))/g, '$1,').replace(/(\d) (?=\d{3}(?!\d)\s*(?:thousand|million|billion)?\s*(?:GH[₵¢]|GHS|₵)(?![A-Za-z]))/g, '$1,');
  s = s.replace(/((?:GH[₵¢]|₵)\s?\d{1,3}) (\d{3}(?!\d))/g, '$1,$2');
  s = s.replace(CEDI, (_m, n, sc) => cedis(n, sc));
  s = s.replace(/(\d[\d,]*(?:\.\d+)?)(\s(?:thousand|million|billion|trillion))?\s+(?:GH[₵¢]|GHS|₵)(?![A-Za-z])/g,
    (_m, n: string, sc?: string) => cedis(n, sc ? sc.trim() : undefined));
  s = s.replace(/(?<![A-Za-z])(?:[Gg][Hh]\s?[₵¢]|₵)(?![\dA-Za-z])/g, 'Ghana cedis');
  // Economics symbols written outside maths: "MU_1" -> "M U 1", "P^*" -> "P star".
  s = s.replace(/\b([A-Z]{1,3})_\{?(\d+|[A-Za-z])\}?\b/g, (_m, a: string, b: string) => `${a.split('').join(' ')} ${b}`);
  s = s.replace(/\b([A-Z])\s?\^\s?\*/g, '$1 star');
  // A lone "($)" naming the dollar sign, and a dollar sign before an amount.
  s = s.replace(/\(\$(?=USD\))/g, '(').replace(/\$\s?(?=\d)/g, '').replace(/\$/g, 'dollar sign');
  return s;
}
