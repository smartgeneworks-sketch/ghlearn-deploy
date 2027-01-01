import { moneyToSpeech } from './currency';
/**
 * Social Studies text -> words for the Listen buttons: Ghana cedi amounts, year and century ranges, "c. 1500",
 * and well-known abbreviations (spelled out as letters, or read as a word where that is how Ghanaians say it).
 * Years themselves ("1957") are left as digits: speech engines read four-digit years as years.
 * Place names are kept as written, except a short list that engines reliably mispronounce.
 */
const LETTERS = ['AU', 'GES', 'NCCE', 'MTTD', 'NRSA', 'DVLA', 'UN', 'UNO', 'OAU', 'EU', 'EC', 'MP', 'MPs', 'USA', 'UK', 'WTO', 'WHO', 'FDA', 'GSA', 'GRA', 'NHIS', 'EPA', 'ECG', 'BoG', 'NaCCA', 'SHS', 'JHS', 'BECE', 'WASSCE', 'NGO', 'NGOs', 'CSO', 'CSOs', 'IGO', 'IGOs', 'MNC', 'MNCs', 'MMDA', 'MMDAs', 'SDG', 'SDGs', 'NPP', 'NDC', 'CPP', 'UGCC', 'PNDC', 'GDP', 'ICT', 'SME', 'SMEs', 'PPA', 'CHRAJ', 'GNFS', 'NADMO', 'NDPC', 'IMF', 'GSE', 'PLC', 'HR', 'HRM', 'HRIM', 'CEO', 'CEOs', 'CSR', 'SOE', 'SOEs', 'CRM', 'TIN', 'RGD', 'VAT', 'AGM', 'NLC', 'GCB', 'KPI', 'KPIs', 'GIPC', 'SEO', 'PPC', 'IAS', 'IFRS', 'ICAG', 'PAYE', 'NPV', 'IRR', 'BEP', 'WIP', 'COGS', 'OAR', 'NBV', 'NPO', 'NPOs', 'GRN', 'MRN', 'EPS', 'ROCE', 'CVP', 'IPO', 'IRC', 'GASF', 'LBCs', 'MPV', 'MUV', 'DLRV', 'DLEV', 'DLCV', 'DMCV', 'LEV'];
const WORDS: Record<string, string> = { ECOWAS: 'Ecowas', SSNIT: 'Snit', UNESCO: 'Unesco', UNICEF: 'Unicef', NaCCA: 'Nacca', WASSCE: 'Wassce', NADMO: 'Nadmo', CHRAJ: 'Chraj', AfCFTA: 'A f C F T A', SWOT: 'Swot', PESTEL: 'Pestel', PEST: 'Pest', VALCO: 'Valco', CLOGSAG: 'Clogsag', GNAT: 'Gnat', Plc: 'P L C', Ltd: 'Limited', FIFO: 'fifo', LIFO: 'lifo', AVCO: 'avco', GAAP: 'gap' };
const SAY: Record<string, string> = { Tamale: 'Tah-mah-leh', Nkrumah: 'N-krumah' };
const spell = (w: string) => w.replace(/s$/, (m) => (w.length > 2 && /[A-Z]{2}s$/.test(w) ? '\u0000' : m)).split('').filter((c) => c !== '\u0000').join(' ') + (/[A-Z]{2}s$/.test(w) ? "'s" : '');
export function socialToSpeech(t: string): string {
  let s = String(t ?? '');
  s = moneyToSpeech(s);
  s = s.replace(/\bc\.\s?(\d{3,4})\b/g, 'circa $1');
  // Business Management abbreviations with digits, company suffixes, and ratio phrasing.
  s = s.replace(/\bLtd\./g, 'Limited').replace(/\bB2B\b/g, 'B to B').replace(/\bB2C\b/g, 'B to C').replace(/\b([47])Ps\b/g, "$1 P's");
  s = s.replace(/\bratio\s+of\s+(\d+)\s*:\s*(\d+)\b/gi, 'ratio of $1 to $2').replace(/\b(\d+)\s*:\s*(\d+)\s+ratio\b/gi, '$1 to $2 ratio');
  // Financial Accounting: placeholder years ("20X1", "31/12/20X5"), account abbreviation, and debit/credit markers.
  s = s.replace(/\b(\d{2})X(\d)\b/g, '$1 X $2');
  s = s.replace(/\bA\/c\b\.?/g, 'account').replace(/\bA\/cs\b\.?/g, 'accounts');
  // "Dr"/"Cr" mean debit/credit only in ledger contexts; titles such as "Dr. Kwame Nkrumah" or "Dr Kofi" stay unchanged.
  s = s.replace(/\(\s*(Dr|Cr)\.?\s*\)/g, (_m, x: string) => `(${x === 'Dr' ? 'debit' : 'credit'})`);
  s = s.replace(/\b(Dr|Cr)\b\.?(?=\s+(?:Details|Amount|Balance|balances?|side|Side|column|Column)\b)/g, (_m, x: string) => (x === 'Dr' ? 'debit' : 'credit'));
  // Journal entries ("Dr Suspense ... Cr Bank", "1. Dr Cash"): no full stop after Dr/Cr, at the start of a line,
  // after a list number, or inside brackets. "Dr. Kwame" and "met Dr Kofi" are not matched.
  s = s.replace(/(^|\n|\(|;\s*|\b\d{1,2}\.\s+)(Dr|Cr)\s+(?=[A-Z])/g, (_m, pre: string, x: string) => `${pre}${x === 'Dr' ? 'debit' : 'credit'} `);
  // Inside a bracketed journal entry, the credit line follows a comma: "(Dr Ven, Cr Bank)".
  s = s.replace(/\(([^()]*\bdebit\b[^()]*?),\s*(Dr|Cr)\s+(?=[A-Z])/g, (_m, inner: string, x: string) => `(${inner}, ${x === 'Dr' ? 'debit' : 'credit'} `);
  s = s.replace(/\(([^()]*\bcredit\b[^()]*?),\s*(Dr|Cr)\s+(?=[A-Z])/g, (_m, inner: string, x: string) => `(${inner}, ${x === 'Dr' ? 'debit' : 'credit'} `);
  s = s.replace(/\(\s*(Dr|Cr)\s+(?=[A-Z])/g, (_m, x: string) => `(${x === 'Dr' ? 'debit' : 'credit'} `);
  s = s.replace(/\b(Dr|Cr)\b(?!\.?\s*[A-Z][a-z])/g, (m, x: string, at: number, all: string) => {
    // "GH¢400 Dr" / "GH¢1,260 Cr" balance markers, or "Dr, Cr" pairs.
    const before = all.slice(Math.max(0, at - 12), at);
    if (/\bcedis?\s*$/.test(before) || /\b(?:Dr|Cr)\b\s*,\s*$/.test(before)) return x === 'Dr' ? 'debit' : 'credit';
    return m;
  });
  // Constitutional articles and clauses (before mathTextToSpeech sees e.g. "78(1)" as multiplication).
  s = s.replace(/\b(?:Article|Art\.)\s*(\d{1,3})\s*\((\d{1,2})\)\s*\(([a-z])\)/gi, 'Article $1, clause $2, paragraph $3');
  s = s.replace(/\b(?:Article|Art\.)\s*(\d{1,3})\s*\((\d{1,2})\)/gi, 'Article $1, clause $2');
  s = s.replace(/\b(?:Article|Art\.)\s*(\d{1,3})\s*\(([a-z])\)/gi, 'Article $1, paragraph $2');
  s = s.replace(/\bArt\.\s*(\d{1,3})\b/g, 'Article $1');
  s = s.replace(/\b(\d{3,4})\s?[–—-]\s?(\d{2,4})\b(?!\s?[-–]\s?\d)/g, '$1 to $2').replace(/\b(\d{1,2}(?:st|nd|rd|th))\s?[–—-]\s?(\d{1,2}(?:st|nd|rd|th))\b/g, '$1 to $2');
  s = s.replace(/\b([A-Za-z]{2,7})\b/g, (m, w: string, at: number, all: string) => {
    // An all-capitals heading ("WHO WE ARE") is ordinary words, not abbreviations.
    // Drop partial words cut off at the edges of the window (e.g. "IFRS" cut to "IFR"), which are not headings.
    const before = (at > 12 && /[A-Za-z]/.test(all[at - 13]) ? all.slice(at - 12, at).replace(/^[A-Za-z]+/, '') : all.slice(Math.max(0, at - 12), at));
    const afterRaw = all.slice(at + w.length, at + w.length + 12);
    const after = (/[A-Za-z]/.test(all[at + w.length + 12] ?? '') ? afterRaw.replace(/[A-Za-z]+$/, '') : afterRaw);
    const around = `${before} ${after}`;
    if (/\b[A-Z]{3,}\b/.test(around.replace(new RegExp(`\\b(${[...LETTERS, ...Object.keys(WORDS)].join('|')})\\b`, 'g'), ''))) return m;
    if (WORDS[w]) return WORDS[w]; if (LETTERS.includes(w)) return spell(w); return SAY[w] ?? m; });
  return s;
}
