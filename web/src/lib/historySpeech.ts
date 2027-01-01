/**
 * History text -> words for the Listen buttons: BCE/BC and CE/AD after (or before) a year, decades ("1880s", which
 * the maths reader would otherwise say as "1880 seconds"), Roman numerals after a ruler's name ("Henry VIII"),
 * and the abbreviations WWI/WWII. Centuries ("15th century") and year ranges are already read correctly.
 * Applied before socialToSpeech and mathTextToSpeech, and only changes these history patterns.
 */
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
function romanValue(r: string): number {
  let v = 0;
  for (let i = 0; i < r.length; i++) { const a = ROMAN[r[i]], b = ROMAN[r[i + 1]] ?? 0; v += a < b ? -a : a; }
  return v;
}
const validRoman = (r: string) => /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(r) && r.length > 0;
const ordinal = (n: number) => ORD[n] ?? String(n);

export function historyToSpeech(t: string): string {
  let s = String(t ?? '');
  // Decades: "1880s", "the 1960s–1970s". Keep the decade word so the maths reader does not treat "s" as seconds.
  // The apostrophe stops the maths reader from taking the "s" as seconds.
  s = s.replace(/\b(\d{3,4}0)s\b/g, "$1's");
  s = s.replace(/\b(\d{3,4}0's)\s?[–—-]\s?(\d{3,4}0's)\b/g, '$1 to $2');
  // Eras after a year or century: 700 CE, 50,000 BCE, 31 BC, 1500 AD, 1st century AD.
  s = s.replace(/(\d|\bcentury|\bcenturies)\s+BCE\b/g, '$1 before the Common Era');
  s = s.replace(/(\d|\bcentury|\bcenturies)\s+CE\b/g, '$1 of the Common Era');
  s = s.replace(/(\d|\bcentury|\bcenturies)\s+BC\b/g, '$1 before Christ');
  s = s.replace(/(\d|\bcentury|\bcenturies)\s+AD\b/g, '$1 Anno Domini');
  s = s.replace(/\bAD\s+(\d{1,4})\b/g, 'Anno Domini $1');
  s = s.replace(/\bBC\s+(\d{1,4})\b/g, '$1 before Christ');
  // World wars
  s = s.replace(/\bWWII\b|\bWW2\b/g, 'World War Two').replace(/\bWWI\b|\bWW1\b/g, 'World War One');
  s = s.replace(/\bWorld War II\b/g, 'World War Two').replace(/\bWorld War I\b(?!I)/g, 'World War One');
  // Roman numerals after a name: "Henry VIII", "Charles II", "Edward IV". Not a lone "I", "V" or "X" used as a letter,
  // and not words such as "MIX" or abbreviations.
  s = s.replace(/\b([A-Z][a-z]+(?:\s+(?:the|of|de))?)\s+([IVXLCDM]{1,6})\b/g, (m, name: string, r: string) => {
    if (!validRoman(r)) return m;
    const n = romanValue(r);
    if (n < 1 || n > 20) return m;
    if (/^(Part|Section|Volume|Book|Chapter|Phase|Stage|Type|Class|Group|Unit|World|War|Figure|Table|Activity|Appendix|Section|Volume|Strand|Phase|Article|Clause)$/i.test(name)) return m;
    return `${name} the ${ordinal(n)}`;
  });
  return s;
}
