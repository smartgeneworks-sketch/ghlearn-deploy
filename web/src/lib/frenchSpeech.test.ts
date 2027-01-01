import { describe, it, expect } from 'vitest';
import {
  frenchToSpeech,
  frenchNumberToWords,
  frenchOrdinalToWords,
  frenchSpeechSegments,
  detectFrenchOrEnglish,
  isFrenchLesson,
} from './frenchSpeech';
import { speakable } from '../components/Listen';

describe('french speech helper', () => {
  it('preserves French accents and normalises elisions', () => {
    expect(frenchToSpeech("L’école et d’accord, aujourd’hui j’aime l' été")).toBe("L'école et d'accord, aujourd'hui j'aime l'été");
    expect(frenchToSpeech("S'il vous plaît, comment vous appelez-vous ?")).toBe("S'il vous plaît, comment vous appelez-vous ?");
    expect(frenchToSpeech("« Bonjour, je m'appelle Ama ! »")).toBe("Bonjour, je m'appelle Ama !");
  });

  it('reads French numbers and ordinals accurately', () => {
    expect(frenchNumberToWords(0)).toBe('zéro');
    expect(frenchNumberToWords(21)).toBe('vingt-et-un');
    expect(frenchNumberToWords(71)).toBe('soixante-et-onze');
    expect(frenchNumberToWords(80)).toBe('quatre-vingts');
    expect(frenchNumberToWords(81)).toBe('quatre-vingt-un');
    expect(frenchNumberToWords(99)).toBe('quatre-vingt-dix-neuf');
    expect(frenchNumberToWords(2026)).toBe('deux mille vingt-six');
    expect(frenchOrdinalToWords(1)).toBe('premier');
    expect(frenchOrdinalToWords(1, true)).toBe('première');
    expect(frenchOrdinalToWords(9)).toBe('neuvième');
    expect(frenchToSpeech('Le 1er étage et la 1ère classe, puis le 3e rang')).toBe('Le premier étage et la première classe, puis le troisième rang');
  });

  it('reads French dates and times', () => {
    expect(frenchToSpeech('Le 1er janvier 2026')).toBe('Le premier janvier deux mille vingt-six');
    expect(frenchToSpeech('Le 14 juillet 1789')).toBe('Le quatorze juillet mille sept cent quatre-vingt-neuf');
    expect(frenchToSpeech('Né le 06/03/1957')).toBe('Né le six mars mille neuf cent cinquante-sept');
    expect(frenchToSpeech('Le cours commence à 8h30 et finit à 14h15')).toBe('Le cours commence à huit heures trente et finit à quatorze heures quinze');
  });

  it('reads French Roman numerals for centuries, monarchs, and literary divisions', () => {
    expect(frenchToSpeech('Au XIXe siècle et au XXIe siècle')).toBe('Au dix-neuvième siècle et au vingt-et-unième siècle');
    expect(frenchToSpeech('Sous Louis XIV et François Ier')).toBe('Sous Louis quatorze et François premier');
    expect(frenchToSpeech('Acte II, Scène III, Partie I')).toBe('Acte deux, Scène trois, Partie une');
  });

  it('expands French abbreviations, currencies, and percentages', () => {
    expect(frenchToSpeech('M. Mensah, Mme Diallo et Mlle Ama, SVP')).toBe("Monsieur Mensah, Madame Diallo et Mademoiselle Ama, s'il vous plaît");
    expect(frenchToSpeech('p. ex. le RDV c.-à-d. la réunion, etc.')).toBe("par exemple le rendez-vous c'est-à-dire la réunion, et cetera");
    expect(frenchToSpeech('La CEDEAO et la OIF')).toBe('La C E D E A O et la O I F');
    expect(frenchToSpeech('n° 12 coûte 50 € ou 5000 FCFA (25 %)')).toBe('numéro douze coûte cinquante euros ou cinq mille francs C F A (vingt-cinq pour cent)');
    expect(frenchToSpeech('nom masc. sing. et adj. fém. plur.')).toBe('nom masculin singulier et adjectif féminin pluriel');
  });

  it('segments bilingual text into fr-FR for French and en-GB for English explanations', () => {
    const segs = frenchSpeechSegments('Use "Bonjour, je m\'appelle Kofi" to introduce yourself politely.');
    expect(segs.some((s) => s.lang === 'fr-FR' && s.text.includes("Bonjour, je m'appelle Kofi"))).toBe(true);
    expect(segs.some((s) => s.lang === 'en-GB' && s.text.includes('introduce yourself politely'))).toBe(true);

    const vocab = frenchSpeechSegments("S'il vous plaît (please, formal)", true);
    expect(vocab).toEqual([
      { text: "S'il vous plaît", lang: 'fr-FR' },
      { text: 'please, formal', lang: 'en-GB' },
    ]);

    expect(detectFrenchOrEnglish('Comment allez-vous ?', 'en-GB')).toBe('fr-FR');
    expect(detectFrenchOrEnglish('This expression is used in formal greetings.', 'fr-FR')).toBe('en-GB');
  });

  it('applies French speech only to French lessons and leaves other subjects untouched', () => {
    expect(isFrenchLesson({ moduleKey: 'S-FRE-Y1.S1.SS1.CS1.LI1' })).toBe(true);
    expect(isFrenchLesson({ subject: { code: 'S-FRE' } })).toBe(true);
    expect(isFrenchLesson({ body: { sourceDocuments: [{ title: 'French_Section 1_LV' }] } })).toBe(true);
    expect(isFrenchLesson({ moduleKey: 'S-LITENG-Y1.S1.SS1.CS1.LI1' })).toBe(false);
    expect(isFrenchLesson({ moduleKey: 'S-HIST-Y1.S1.SS1.CS1.LI1' })).toBe(false);
    expect(speakable('M. Mensah', false, false)).toBe('M. Mensah');
    expect(speakable('M. Mensah', false, true)).toBe('Monsieur Mensah');
  });
  it('reads short French parenthetical fragments in French', () => {
    const rhume = frenchSpeechSegments("« j'ai le nez qui coule » (rhume).");
    expect(rhume.some((s) => s.lang === 'fr-FR' && s.text.includes('rhume'))).toBe(true);
    expect(rhume.some((s) => s.lang === 'en-GB' && s.text.includes('rhume'))).toBe(false);

    const gender = frenchSpeechSegments('le (masculin singulier), la (féminin singulier)');
    expect(gender.filter((s) => s.text.includes('masculin') || s.text.includes('singulier')).every((s) => s.lang === 'fr-FR')).toBe(true);

    const words = frenchSpeechSegments('Rédige un court texte (environ 50 mots) pour décrire ton média préféré.');
    expect(words.some((s) => s.lang === 'fr-FR' && /environ/.test(s.text))).toBe(true);
    expect(words.some((s) => s.lang === 'en-GB' && /environ/.test(s.text))).toBe(false);

    const gloss = frenchSpeechSegments('Bonjour (hello, formal greeting)');
    expect(gloss.some((s) => s.lang === 'en-GB' && /hello/.test(s.text))).toBe(true);
  });
});
