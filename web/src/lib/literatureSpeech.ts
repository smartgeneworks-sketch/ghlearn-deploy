/**
 * Literature in English text -> words for the Listen and Pronounce buttons.
 * Act, Scene, Stanza and similar references with Roman numerals ("Act II Scene iii", "Act III, Scene ii") are read as
 * cardinal numbers ("Act two Scene three"). The History reader would otherwise say "Act the second", and lower-case
 * Roman numerals such as "iii" are not read as numbers at all.
 * Literary abbreviations: "PEE" (Point, Evidence, Explanation) and rhyme schemes ("ABAB", "ABCB") are spelled out,
 * "LM" is read as "learner manual", and "e.g.", "i.e.", "etc." are expanded.
 * Dates are read as calendar dates, and literary terms that voices often mispronounce are respelled for speech only.
 * Applied before historyToSpeech, socialToSpeech and mathTextToSpeech.
 */
const ROMAN: Record<string, number> = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };
const CARD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
function romanValue(r: string): number {
  const s = r.toLowerCase();
  let v = 0;
  for (let i = 0; i < s.length; i++) { const a = ROMAN[s[i]], b = ROMAN[s[i + 1]] ?? 0; v += a < b ? -a : a; }
  return v;
}
const validRoman = (r: string) => /^(m{0,3}(cm|cd|d?c{0,3})(xc|xl|l?x{0,3})(ix|iv|v?i{0,3}))$/i.test(r) && r.length > 0 && (r === r.toUpperCase() || r === r.toLowerCase());
const cardinal = (n: number) => CARD[n] ?? String(n);
const spell = (w: string) => w.split('').join(' ');

const UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
function under100(n: number): string {
  if (n < 20) return UNITS[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + UNITS[n % 10] : '');
}
function yearWords(y: string): string {
  const n = Number(y);
  if (n >= 2000 && n <= 2009) return n === 2000 ? 'two thousand' : 'two thousand and ' + UNITS[n - 2000];
  if (n < 1000 || n > 2099) return y;
  const hi = Math.floor(n / 100), lo = n % 100;
  if (lo === 0) return under100(hi) + ' hundred';
  return under100(hi) + ' ' + (lo < 10 ? 'oh ' + UNITS[lo] : under100(lo));
}
function decadeWords(y: string): string {
  const w = yearWords(y);
  if (w.endsWith('y')) return w.slice(0, -1) + 'ies';
  return w + 's';
}
function dayWords(n: number): string {
  if (n <= 20) return ORDINAL[n];
  if (n === 30) return 'thirtieth';
  return TENS[Math.floor(n / 10)] + '-' + ORDINAL[n % 10];
}
const MONTH = '(?:January|February|March|April|May|June|July|August|September|October|November|December)';
const YEAR = '(?:1[0-9]{3}|20[0-9]{2})';

const TERMS: Record<string, string> = {
  'dénouement': 'day-noo-mahn',
  'denouement': 'day-noo-mahn',
  'deus ex machina': 'day-us ex mah-ki-nah',
  'onomatopoeia': 'on-oh-mat-oh-pee-ah',
  'onomatopoeic': 'on-oh-mat-oh-pee-ik',
  'enjambment': 'en-jam-ment',
  'caesura': 'si-zyoor-ah',
  'synecdoche': 'si-nek-doh-kee',
  'metonymy': 'meh-ton-ih-mee',
  'hamartia': 'hah-mar-tee-ah',
  'anagnorisis': 'an-ag-no-rih-sis',
  'peripeteia': 'perry-peh-tee-ah',
  'personae': 'per-soh-nee',
  'villanelle': 'vil-ah-nel',
  'villanelles': 'vil-ah-nels',
  'haiku': 'high-koo',
  'idyll': 'eye-dil',
  'idylls': 'eye-dils',
  'bildungsroman': 'bil-doongs-roh-mahn',
  'soliloquy': 'so-lil-oh-kwee',
  'soliloquies': 'so-lil-oh-kweez',
  'hyperbole': 'high-per-boh-lee',
  'anansesem': 'ah-nahn-seh-sem',
  'anansegoro': 'ah-nahn-seh-goh-roh',
  'sci-fi': 'science fiction',
};
const TERM_RE = new RegExp('(?<![\\p{L}\\p{N}_])(' + Object.keys(TERMS).sort((a, b) => b.length - a.length).join('|') + ')(?![\\p{L}\\p{N}_])', 'giu');

export function literatureToSpeech(t: string): string {
  let s = String(t ?? '');

  // Abbreviations in references: "Act. II", "Ch. III", "Vol. II".
  s = s.replace(/\b(?:Act)\.\s*(?=[IVXLCDM\d])/g, 'Act ');
  s = s.replace(/\b(?:Ch|Chap|ch|chap)\.\s*(?=\d)/g, 'chapter ');
  s = s.replace(/\b(?:Vol|vol)\.\s*(?=\d)/g, 'volume ');
  s = s.replace(/\b(?:Fig|fig)\.\s*(?=\d)/g, 'figure ');

  // Ranges and lists: "Acts II–IV", "Scenes i and iii".
  s = s.replace(/\b(Acts?|Scenes?|Stanzas?|Cantos?)\s+([IVXLCDM]+|[ivxlcdm]+)\s*([–—-]|\band\b|\bto\b|\bor\b)\s*([IVXLCDM]+|[ivxlcdm]+)\b/g,
    (m, word: string, a: string, sep: string, b: string) => {
      if (!validRoman(a) || !validRoman(b)) return m;
      const x = romanValue(a), y = romanValue(b);
      if (x < 1 || x > 20 || y < 1 || y > 20) return m;
      return word + ' ' + cardinal(x) + ' ' + (/[–—-]/.test(sep) ? 'to' : sep) + ' ' + cardinal(y);
    });
  // "Act II", "Scene iii", "Act III, Scene ii", "Stanza IV", "Book II", "Canto I".
  s = s.replace(/\b(Acts?|Scenes?|Stanzas?|Cantos?|Books?|Volumes?|Chapters?|Parts?)\s+([IVXLCDMivxlcdm]{1,7})\b/g, (m, word: string, r: string) => {
    if (!validRoman(r)) return m;
    const n = romanValue(r);
    if (n < 1 || n > 20) return m;
    // A lone capital "I" after a word can be the pronoun in a heading; keep it only for Act/Scene/Stanza/Canto.
    if (r === 'I' && !/^(act|scene|stanza|canto)/i.test(word)) return m;
    return word + ' ' + cardinal(n);
  });
  s = s.replace(/\bSc\.\s*(?=\d)/g, 'Scene ');

  // Calendar dates.
  s = s.replace(new RegExp('\\b(' + MONTH + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(' + YEAR + '))?\\b(?!\\s*[-–]\\s*\\d)', 'g'),
    (m, month: string, day: string, year?: string) => {
      const d = Number(day);
      if (d < 1 || d > 31) return m;
      return month + ' the ' + dayWords(d) + (year ? ', ' + yearWords(year) : '');
    });
  s = s.replace(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(' + MONTH + ')\\b(?:,?\\s+(' + YEAR + ')\\b)?', 'g'),
    (m, day: string, month: string, year?: string) => {
      const d = Number(day);
      if (d < 1 || d > 31) return m;
      return 'the ' + dayWords(d) + ' of ' + month + (year ? ', ' + yearWords(year) : '');
    });
  s = s.replace(new RegExp('\\b(' + MONTH + ')\\s+(' + YEAR + ')\\b', 'g'), (_m, month: string, y: string) => month + ' ' + yearWords(y));
  s = s.replace(new RegExp('\\b(' + YEAR + ")['’]?s\\b", 'g'), (m, y: string) => Number(y) % 10 === 0 ? decadeWords(y) : m);
  s = s.replace(/\b(1[0-9]{3}|20[0-9]{2})\s*[–—-]\s*(1[0-9]{3}|20[0-9]{2})\b(?!\s*[-–]\s*\d)/g,
    (m, a: string, b: string, at: number, all: string) => {
      // Leave ranges used for quantities or currency to the other readers.
      const before = all.slice(Math.max(0, at - 4), at);
      if (/[₵$£€]\s*$|GH¢\s*$/.test(before)) return m;
      if (/^\s*(?:words|lines|pages|people|metres|meters|kg|km|cedis|students|learners|copies)\b/i.test(all.slice(at + m.length))) return m;
      return yearWords(a) + ' to ' + yearWords(b);
    });
  s = s.replace(new RegExp('\\b(in|since|until|before|after|during|born|died|published|written|circa|c\\.)\\s+(' + YEAR + ')\\b(?![,.]\\d)', 'gi'),
    (m, pre: string, y: string, at: number, all: string) => {
      const rest = all.slice(at + m.length);
      if (/^\s*(?:words?|lines?|pages?|people|metres?|meters?|kilograms?|kg|km|cedis?|students?|learners?|books?|copies|units|grams?|%|percent|to\s+\d)/i.test(rest)) return m;
      return (pre.toLowerCase() === 'c.' ? 'circa' : pre) + ' ' + yearWords(y);
    });
  s = s.replace(new RegExp('\\(([A-Za-z][^()\\n]{0,40},\\s*)?(' + YEAR + ')\\)', 'g'),
    (_m, prefix: string | undefined, y: string) => '(' + (prefix ?? '') + yearWords(y) + ')');

  // Line, page and syllable references.
  s = s.replace(/\b5\s*[-–,]\s*7\s*[-–,]\s*5\b/g, 'five, seven, five');
  s = s.replace(/\b([Ll]ines?|[Ss]tanzas?|[Pp]ages?)\s+(\d+)\s*[–—-]\s*(\d+)\b/g, '$1 $2 to $3');
  s = s.replace(/\bpp\.\s*(\d+)(?:\s*[–—-]\s*(\d+))?/g, (_m, a: string, b?: string) => 'pages ' + a + (b ? ' to ' + b : ''));
  s = s.replace(/(?<![\w.])p\.\s*(\d+)/g, 'page $1');
  s = s.replace(/(?<![\w.])ll\.\s*(\d+)(?:\s*[–—-]\s*(\d+))?/g, (_m, a: string, b?: string) => 'lines ' + a + (b ? ' to ' + b : ''));
  s = s.replace(/(?<![\w.])l\.\s*(\d+)/g, 'line $1');

  // Rhyme schemes, handled before spelling individual schemes.
  s = s.replace(/\b((?:[Rr]hyme|[Rr]hyming)\s+(?:scheme|pattern))(\s*(?:(?:is|of)\s+)?(?::\s*)?)([^\n;.!?]+)/g, (m, pre: string, sep: string, rest: string) => {
      const found = /^([A-H]{2,}(?:(?:\s*,\s*|\s+|[-/])[A-H]{1,})*|[a-h]{2,}(?:(?:\s*,\s*|\s+|[-/])[a-h]{1,})*)\b/.exec(rest);
      if (!found) return m;
      let scheme = found[1];
      // Stop at ordinary words that happen to follow the scheme.
      const groups: string[] = [];
      let end = 0;
      for (const g of scheme.matchAll(/[A-Ha-h]+/g)) {
        const w = g[0];
        if (w === w.toLowerCase() && /^(a|ah|ad|be|bad|bed|bag|cab|had|he|age|add|ace|cafe|each|face|fed|feed|cede|deaf|fade|ed|eg|eh|ebb)$/.test(w) && groups.length > 0) break;
        groups.push(spell(w.toUpperCase()));
        end = (g.index ?? 0) + w.length;
      }
      scheme = groups.join(', ');
      return pre + sep + scheme + rest.slice(end);
    });
  // Schemes written before the term, e.g. "ABAB CDCD GG rhyme scheme".
  s = s.replace(/\b((?:[A-H]{2,})(?:[ -][A-H]{2,})*)(?=\s+(?:rhym(?:e|ing)\s+(?:scheme|pattern)))/g, (m) => m.split(/[ -]/).map(spell).join(', '));
  s = s.replace(/\b(ABAB|ABCB|AABB|ABBA|ABCD|CDCD|EFEF|ABABCDCD|ABABCDCDEE)\b/g, (m) => spell(m));


  // Literary abbreviations.
  s = s.replace(/\bP\.E\.E\.?(?!\w)/g, 'P E E');
  s = s.replace(/\b(?:PEE|PEEL|SMS)\b/g, (m) => spell(m));
  s = s.replace(/\bSTEAL\s+(method|technique|acronym|approach|framework)\b/gi, 'S T E A L $1');
  s = s.replace(/\bPOV\b/g, 'point of view');
  s = s.replace(/\b([123])(st|nd|rd)(?=[- ]person\b)/g, (_m, n: string) => ({ '1': 'first', '2': 'second', '3': 'third' } as Record<string, string>)[n]);
  s = s.replace(/\bLM\b/g, 'learner manual').replace(/\bLMs\b/g, 'learner manuals');
  s = s.replace(/\be\.g\.(?=\s|,|$)/g, 'for example').replace(/\bi\.e\.(?=\s|,|$)/g, 'that is');
  s = s.replace(/\betc\.(?=\s|$|[,;)])/g, 'et cetera');
  s = s.replace(/\bvs(?:\.(?=\s|$|[,;)])|(?=\s))/g, 'versus');
  s = s.replace(/\bcf\.(?=\s)/g, 'compare');
  s = s.replace(/\bet al\.(?=\s|$|[,;)])/g, 'and others');

  s = s.replace(TERM_RE, (m) => TERMS[m.toLowerCase()] ?? m);
  return s;
}

/** Literature in English modules, identified by the published module key or its Learner Manual. */
export function isLiteratureLesson(r: any): boolean {
  if (r?.moduleKey) return String(r.moduleKey).startsWith('S-LITENG-');
  const docs = r?.body?.sourceDocuments ?? [];
  return docs.length > 0 && docs.every((d: any) => /^Literature[- ]in[- ]English[_ -]/i.test(String(d?.title ?? '')));
}
