/**
 * French (S-FRE) speech helper for Listen and Pronounce voice tags.
 * Applied strictly to French lessons (isFrenchLesson):
 * - Segments bilingual lesson text so French words/phrases/sentences are spoken with a French voice (fr-FR)
 *   and English explanations are spoken with an English voice (en-GB).
 * - Preserves French accents and normalises elisions so fr-FR speech synthesis pronounces them naturally.
 * - Expands French numbers, ordinals, dates, times, Roman numerals, currencies, and abbreviations.
 */

export type SpeechLang = 'fr-FR' | 'en-GB';
export interface SpeechSegment {
  text: string;
  lang: SpeechLang;
}

const FR_UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf',
];
const FR_TENS = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

export function frenchNumberToWords(n: number): string {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return String(n);
  if (n < 20) return FR_UNITS[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (t === 7 || t === 9) {
      const rem = 10 + u;
      if (t === 7 && u === 1) return 'soixante-et-onze';
      return FR_TENS[t] + '-' + FR_UNITS[rem];
    }
    if (t === 8) {
      if (u === 0) return 'quatre-vingts';
      return 'quatre-vingt-' + FR_UNITS[u];
    }
    if (u === 0) return FR_TENS[t];
    if (u === 1) return FR_TENS[t] + '-et-un';
    return FR_TENS[t] + '-' + FR_UNITS[u];
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    const head = h === 1 ? 'cent' : FR_UNITS[h] + ' cent' + (rem === 0 ? 's' : '');
    return rem === 0 ? head : head + ' ' + frenchNumberToWords(rem);
  }
  if (n < 1000000) {
    const k = Math.floor(n / 1000);
    const rem = n % 1000;
    const head = k === 1 ? 'mille' : frenchNumberToWords(k) + ' mille';
    return rem === 0 ? head : head + ' ' + frenchNumberToWords(rem);
  }
  return String(n);
}

export function frenchOrdinalToWords(n: number, feminine = false): string {
  if (n === 1) return feminine ? 'première' : 'premier';
  if (n === 2) return 'deuxième';
  const base = frenchNumberToWords(n);
  if (base.endsWith('cinq')) return base + 'uième';
  if (base.endsWith('neuf')) return base.slice(0, -1) + 'vième';
  if (base.endsWith('e')) return base.slice(0, -1) + 'ième';
  if (base.endsWith('vingts')) return base.slice(0, -1) + 'ième';
  return base + 'ième';
}

const ROMAN_VAL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
function parseRoman(r: string): number | null {
  const s = r.toUpperCase();
  if (!/^(?:M{0,3})(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/.test(s) || !s) return null;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = ROMAN_VAL[s[i]];
    const next = ROMAN_VAL[s[i + 1]] ?? 0;
    total += cur < next ? -cur : cur;
  }
  return total > 0 ? total : null;
}

const FR_MONTHS = [
  '', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
const FR_MONTH_RE = '(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)';

/** Normalise French text for fr-FR speech synthesis while keeping accents and elisions intact. */
export function frenchToSpeech(input: string): string {
  let s = String(input ?? '');
  if (!s.trim()) return '';

  // Normalise curly apostrophes and remove stray spaces after elision apostrophes
  s = s.replace(/[’‘]/g, "'");
  s = s.replace(/\b([cdjlmnst]|qu|jusqu|puisqu|lorsqu|quelqu|aujourd)'\s+/gi, "$1'");
  s = s.replace(/[«»]/g, ' ');

  // French dates: DD/MM/YYYY
  s = s.replace(/\b(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])\/((?:1\d|20)\d{2})\b/g, (_m, d: string, mo: string, y: string) => {
    const dn = Number(d);
    const dayStr = dn === 1 ? 'premier' : frenchNumberToWords(dn);
    return dayStr + ' ' + FR_MONTHS[Number(mo)] + ' ' + frenchNumberToWords(Number(y));
  });

  // Written French dates: 1er janvier 2026 or 14 juillet 1789
  s = s.replace(new RegExp('\\b(1er|1°|[1-3]?\\d)\\s+(' + FR_MONTH_RE + ')(?:\\s+((?:1\\d|20)\\d{2}))?\\b', 'gi'), (_m, d: string, mo: string, y?: string) => {
    const dn = d.toLowerCase().startsWith('1e') || d === '1°' ? 1 : Number(d);
    const dayStr = dn === 1 ? 'premier' : frenchNumberToWords(dn);
    const yrStr = y ? ' ' + frenchNumberToWords(Number(y)) : '';
    return dayStr + ' ' + mo.toLowerCase() + yrStr;
  });

  // French times: 8h30, 14 h 15, 12h00, 1h05, 9h
  s = s.replace(/\b([01]?\d|2[0-3])\s*h(?:\s*([0-5]\d))?\b/gi, (_m, h: string, mi?: string) => {
    const hn = Number(h);
    const hourWord = hn === 0 ? 'minuit' : hn === 1 ? 'une heure' : frenchNumberToWords(hn) + ' heures';
    if (!mi || Number(mi) === 0) return hourWord;
    return hourWord + ' ' + frenchNumberToWords(Number(mi));
  });

  // Centuries / arrondissements with Roman numerals: XIXe siècle, XXIe, XVIIIème
  s = s.replace(/\b([IVX]{1,5})(?:e|è|ème|er|re|ère)\b(?=\s+siècle|\s+arrondissement|\b)/g, (m, rom: string) => {
    const n = parseRoman(rom);
    if (!n || n > 30) return m;
    const fem = /re$|ère$/i.test(m);
    return frenchOrdinalToWords(n, fem);
  });

  // Monarchs / popes with Roman numerals: Louis XIV, François Ier, Henri IV, Napoléon III
  s = s.replace(/\b(Louis|Henri|Charles|François|Napoléon|Philippe|Jean-Paul|Benoît|Pie)\s+([IVX]{1,5})(er)?\b/g, (m, name: string, rom: string, er?: string) => {
    const n = parseRoman(rom);
    if (!n || n > 25) return m;
    if (n === 1 || er) return name + ' premier';
    return name + ' ' + frenchNumberToWords(n);
  });

  // Literary / structural references with Roman numerals: Acte II, Scène III, Chapitre IV, Partie I
  s = s.replace(/\b(Acte|Scène|Scene|Chapitre|Partie|Tome|Section|Livre|Volume|Chant|Strophe)\s+([IVX]{1,5})\b/gi, (m, label: string, rom: string) => {
    const n = parseRoman(rom);
    if (!n || n > 30) return m;
    const isFem = /^(scène|scene|partie|section|strophe)$/i.test(label);
    const numWord = n === 1 ? (isFem ? 'une' : 'un') : frenchNumberToWords(n);
    return label + ' ' + numWord;
  });

  // French ordinals: 1er, 1re, 1ère, 2e, 2ème, 3e, 21e
  s = s.replace(/\b(\d{1,3})(er|re|ère|e|ème)\b/gi, (_m, num: string, suf: string) => {
    const n = Number(num);
    const fem = /^re$|^ère$/i.test(suf);
    return frenchOrdinalToWords(n, fem);
  });

  // Abbreviations (titles, common, grammatical, institutional)
  s = s.replace(/\bMM\.(?=\s|$)/g, 'Messieurs');
  s = s.replace(/\bM\.(?=\s+[A-ZÀ-ÖØ-Þ])/g, 'Monsieur');
  s = s.replace(/\bMmes\.?\b/g, 'Mesdames');
  s = s.replace(/\bMme\.?\b/g, 'Madame');
  s = s.replace(/\bMlles\.?\b/g, 'Mesdemoiselles');
  s = s.replace(/\bMlle\.?\b/g, 'Mademoiselle');
  s = s.replace(/\bDr\.(?=\s+[A-ZÀ-ÖØ-Þ])/g, 'Docteur');
  s = s.replace(/\bProf\.(?=\s+[A-ZÀ-ÖØ-Þ])/g, 'Professeur');
  s = s.replace(/\bc\.-à-d\.?(?=\s|,|$)/gi, "c'est-à-dire");
  s = s.replace(/\bp\.\s*ex\.?(?=\s|,|$)/gi, 'par exemple');
  s = s.replace(/\bpar\s+ex\.?(?=\s|,|$)/gi, 'par exemple');
  s = s.replace(/\betc\.(?=\s|$|[,;)])/gi, 'et cetera');
  s = s.replace(/\bcf\.(?=\s)/gi, 'confère');
  s = s.replace(/\bN\.B\.?\b/g, 'nota bene');
  s = s.replace(/\b[nN]°\s*(\d+)?/g, (_m, num?: string) => (num ? 'numéro ' + frenchNumberToWords(Number(num)) : 'numéro'));
  s = s.replace(/\b(?:S\.V\.P\.?|s\.v\.p\.?|SVP)\b/g, "s'il vous plaît");
  s = s.replace(/\b(?:S\.T\.P\.?|s\.t\.p\.?|STP)\b/g, "s'il te plaît");
  s = s.replace(/\bRDV\b/g, 'rendez-vous');
  s = s.replace(/\b(?:CEDEAO|OIF|ONU|OMS|UNESCO|UA|SMS|SHS|GH)\b/g, (m) => (m === 'UNESCO' ? 'Unesco' : m.split('').join(' ')));
  s = s.replace(/\bLM\b/g, "manuel de l'apprenant");

  // Grammatical abbreviations common in French lessons
  s = s.replace(/\bmasc\.(?=\s|$|[,;)])/gi, 'masculin');
  s = s.replace(/\bfém\.(?=\s|$|[,;)])/gi, 'féminin');
  s = s.replace(/\bsing\.(?=\s|$|[,;)])/gi, 'singulier');
  s = s.replace(/\bplur?\.(?=\s|$|[,;)])/gi, 'pluriel');
  s = s.replace(/\badj\.(?=\s|$|[,;)])/gi, 'adjectif');
  s = s.replace(/\badv\.(?=\s|$|[,;)])/gi, 'adverbe');
  s = s.replace(/\bprép\.(?=\s|$|[,;)])/gi, 'préposition');
  s = s.replace(/\binf\.(?=\s|$|[,;)])/gi, 'infinitif');
  s = s.replace(/\bpers\.(?=\s|$|[,;)])/gi, 'personne');

  // Currencies & percentages in French
  s = s.replace(/\b(\d+(?:[\s.]\d{3})*)\s*€/g, (_m, n: string) => frenchNumberToWords(Number(n.replace(/[\s.]/g, ''))) + ' euros');
  s = s.replace(/\b(\d+(?:[\s.]\d{3})*)\s*(?:FCFA|F\s*CFA)\b/gi, (_m, n: string) => frenchNumberToWords(Number(n.replace(/[\s.]/g, ''))) + ' francs C F A');
  s = s.replace(/\b(\d+(?:,\d+)?)\s*%/g, (_m, n: string) => {
    const parts = n.split(',');
    if (parts.length === 2) return frenchNumberToWords(Number(parts[0])) + ' virgule ' + frenchNumberToWords(Number(parts[1])) + ' pour cent';
    return frenchNumberToWords(Number(parts[0])) + ' pour cent';
  });

  // Decimal numbers with French comma (e.g. 3,5)
  s = s.replace(/\b(\d+),(\d+)\b/g, (_m, a: string, b: string) => frenchNumberToWords(Number(a)) + ' virgule ' + frenchNumberToWords(Number(b)));

  // Standalone integers up to 999999
  s = s.replace(/\b(\d{1,6})\b/g, (_m, n: string) => frenchNumberToWords(Number(n)));

  return s.replace(/\s+/g, ' ').trim();
}

const FR_DIACRITIC_RE = /[éèêëàâäîïôöùûüçœæÉÈÊËÀÂÄÎÏÔÖÙÛÜÇŒÆ]/;
const FR_ELISION_RE = /\b(?:l|d|j|s|n|c|m|t|qu|jusqu|puisqu|lorsqu|aujourd)['’][a-zà-öø-ÿ]/i;

const FR_WORDS = new Set([
  'bonjour', 'bonsoir', 'salut', 'coucou', 'merci', 'au', 'revoir', 'oui', 'non', 'bienvenue',
  'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'moi', 'toi', 'lui', 'eux',
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'aux', 'ce', 'cet', 'cette', 'ces',
  'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs',
  'suis', 'es', 'est', 'sommes', 'sont', 'ai', 'as', 'avons', 'avez', 'ont',
  'vais', 'vas', 'va', 'allons', 'allez', 'vont', 'fais', 'fait', 'faisons', 'faites', 'font',
  'dans', 'avec', 'pour', 'chez', 'sur', 'sous', 'entre', 'sans', 'vers', 'par', 'mais', 'donc', 'car', 'ou', 'et', 'en', 'de', 'ne', 'pas', 'plus', 'se',
  'comment', 'pourquoi', 'quand', 'qui', 'que', 'quoi', 'quel', 'quelle', 'quels', 'quelles',
  'très', 'bien', 'mal', 'aussi', 'toujours', 'jamais', 'beaucoup', 'peu', 'trop', 'voici', 'voilà',
  'monsieur', 'madame', 'mademoiselle', 'messieurs', 'mesdames',
  'parler', 'dire', 'aller', 'faire', 'voir', 'savoir', 'pouvoir', 'vouloir', 'devoir', 'prendre', 'venir', 'aimer', 'habiter', 'travailler', 'manger', 'boire', 'lire',
  'famille', 'ami', 'amie', 'amis', 'maison', 'travail', 'temps', 'jour', 'semaine', 'mois', 'an', 'ans', 'heure', 'heures', 'matin', 'soir', 'nuit',
  'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche',
  'janvier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'septembre', 'octobre', 'novembre',
  'français', 'française', 'francophone', 'loisirs', 'voyage', 'santé', 'droits', 'devoirs', 'services', 'sociaux', 'internet',
  'compréhension', 'production', 'orale', 'orales', 'écrit', 'écrits', 'écrite', 'écrites', 'interaction',
  'exemple', 'exercice', 'activité', 'leçon', 'phrase', 'verbe', 'nom', 'adjectif', 'pronom',
  'rhume', 'grippe', 'toux', 'fièvre', 'paludisme', 'masculin', 'féminin', 'singulier', 'pluriel',
  'environ', 'mot', 'mots', 'article', 'articles', 'préposition', 'prépositions', 'infinitif',
]);

const EN_WORDS = new Set([
  'the', 'and', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'this', 'that', 'these', 'those', 'with', 'from', 'for', 'about', 'into', 'onto', 'over', 'under', 'between',
  'your', 'their', 'our', 'his', 'her', 'its', 'my', 'you', 'they', 'we', 'she', 'he', 'it', 'them', 'us',
  'can', 'could', 'will', 'would', 'should', 'shall', 'may', 'might', 'must', 'not', 'but', 'or', 'because',
  'when', 'where', 'what', 'which', 'how', 'who', 'whom', 'whose', 'why', 'if', 'then', 'than', 'also', 'very',
  'used', 'use', 'using', 'means', 'mean', 'meaning', 'refers', 'refer', 'express', 'expresses', 'expressing',
  'example', 'examples', 'mistake', 'correction', 'objective', 'objectives', 'summary', 'lesson', 'learners',
  'learner', 'student', 'students', 'teacher', 'manual', 'french', 'english', 'sentence', 'sentences', 'phrase',
  'phrases', 'word', 'words', 'verb', 'verbs', 'noun', 'nouns', 'adjective', 'adjectives', 'pronoun', 'pronouns',
  'gender', 'masculine', 'feminine', 'plural', 'singular', 'pronunciation', 'accent', 'accents', 'elision',
  'listen', 'answer', 'figure', 'diagram', 'hypothetical', 'greeting', 'greetings', 'introduce', 'introducing',
  'describe', 'describing', 'polite', 'formal', 'informal', 'conversation', 'dialogue', 'text', 'reading', 'writing',
  'speaking', 'listening', 'comprehension', 'vocabulary', 'grammar', 'tense', 'present', 'past', 'future',
]);

/** Decide whether a text span is French or English. */
export function detectFrenchOrEnglish(span: string, defaultLang: SpeechLang = 'en-GB'): SpeechLang {
  const s = span.trim();
  if (!s) return defaultLang;
  let frScore = 0;
  let enScore = 0;

  if (FR_DIACRITIC_RE.test(s)) frScore += 3;
  if (FR_ELISION_RE.test(s)) frScore += 3;
  if (/[«»]/.test(s)) frScore += 3;
  if (/\b(?:MM?\.(?=\s)|Mmes?\.?\b|Mlles?\.?\b|c\.-à-d\.|p\.\s*ex\.|SVP\b|STP\b|RDV\b|FCFA\b)/.test(s)) frScore += 3;

  const words = s.toLowerCase().replace(/[’‘]/g, "'").match(/[a-zà-öø-ÿ]+/g) ?? [];
  for (const w of words) {
    if (FR_WORDS.has(w)) frScore += 2;
    if (EN_WORDS.has(w)) enScore += 2;
  }

  if (frScore === enScore) return defaultLang;
  return frScore > enScore ? 'fr-FR' : 'en-GB';
}

const stripMarkdown = (t: string) =>
  String(t ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/[*_`>|#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Split a bilingual French lesson text into language-tagged segments ready for SpeechSynthesis.
 * Quoted French phrases (« ... » or "..."), parenthetical translations, and French vs English sentences
 * are routed to fr-FR or en-GB respectively.
 */
export function frenchSpeechSegments(
  rawText: string,
  word = false,
  englishFormatter?: (t: string) => string
): SpeechSegment[] {
  const cleaned = stripMarkdown(rawText);
  if (!cleaned) return [];

  const formatPart = (part: string, lang: SpeechLang): string => {
    const t = part.trim();
    if (!t) return '';
    if (lang === 'fr-FR') return frenchToSpeech(t);
    return englishFormatter ? englishFormatter(t) : t;
  };

  if (word) {
    const paren = cleaned.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (paren) {
      const leftLang = detectFrenchOrEnglish(paren[1], 'fr-FR');
      const rightLang = detectFrenchOrEnglish(paren[2], leftLang === 'fr-FR' ? 'en-GB' : 'fr-FR');
      const out: SpeechSegment[] = [];
      const a = formatPart(paren[1], leftLang);
      const b = formatPart(paren[2], rightLang);
      if (a) out.push({ text: a, lang: leftLang });
      if (b) out.push({ text: b, lang: rightLang });
      return out;
    }
    const lang = detectFrenchOrEnglish(cleaned, 'fr-FR');
    const txt = formatPart(cleaned, lang);
    return txt ? [{ text: txt, lang }] : [];
  }

  const pieces: string[] = [];
  // Protect abbreviation dots before sentence splitting
  const protectedText = cleaned.replace(/\b(M|MM|Mme|Mmes|Mlle|Mlles|Dr|Prof|p|ex|etc|cf|masc|fém|sing|pl|plur|adj|adv|prép|inf|pers|N|B|S|V|P|T)\./g, '$1');
  const tokenRe = /«[^»]+»|"[^"]+"|\([^)]+\)|[^.!?;«»"()]+[.!?;:]?/g;
  for (const m of protectedText.matchAll(tokenRe)) {
    const p = m[0].replace(//g, '.').trim();
    if (!p) continue;
    const subs = p.split(/\s+(?:—|–)\s+/);
    for (const sub of subs) {
      if (sub.trim()) pieces.push(sub.trim());
    }
  }

  const rawSegs: SpeechSegment[] = [];
  for (const p of pieces) {
    const isQuoted = (p.startsWith('«') && p.endsWith('»')) || (p.startsWith('"') && p.endsWith('"'));
    const inner = p.replace(/^[«"(]+|[»")]+$/g, '').trim();
    if (!inner || !/[A-Za-zÀ-ÿ]/.test(inner)) continue;
    const parenthetical = p.startsWith('(') && p.endsWith(')');
    const fallback: SpeechLang = isQuoted || parenthetical ? 'fr-FR' : 'en-GB';
    let lang = detectFrenchOrEnglish(inner, fallback);
    if (parenthetical && lang === 'fr-FR') {
      const words = inner.toLowerCase().match(/[a-zà-öø-ÿ]+/g) ?? [];
      const englishHits = words.filter((w) => EN_WORDS.has(w)).length;
      const frenchHits = words.filter((w) => FR_WORDS.has(w)).length;
      if (englishHits > frenchHits) lang = 'en-GB';
    }
    const formatted = formatPart(inner, lang);
    if (formatted) rawSegs.push({ text: formatted, lang });
  }

  const merged: SpeechSegment[] = [];
  for (const seg of rawSegs) {
    const prev = merged[merged.length - 1];
    if (prev && prev.lang === seg.lang && prev.text.length + seg.text.length + 1 < 220) {
      prev.text = prev.text + ' ' + seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/** French modules, identified by the published module key (S-FRE-...) or subject/manual metadata. */
export function isFrenchLesson(r: any): boolean {
  if (r?.moduleKey) return String(r.moduleKey).startsWith('S-FRE-');
  if (r?.subject?.code) return String(r.subject.code) === 'S-FRE';
  const docs = r?.body?.sourceDocuments ?? [];
  return docs.length > 0 && docs.every((d: any) => /^French[_ -]/i.test(String(d?.title ?? '')));
}
