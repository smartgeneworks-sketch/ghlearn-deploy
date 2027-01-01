import { describe, it, expect } from 'vitest';
import { literatureToSpeech, isLiteratureLesson } from './literatureSpeech';
import { speakable } from '../components/Listen';

function speakableLit(text: string) { return speakable(text, true); }

describe('literature in english speech', () => {
  it('reads Act and Scene references with Roman numerals as cardinal numbers', () => {
    expect(speakableLit('Act II Scene iii')).toBe('Act two Scene three');
    expect(speakableLit('Act III, Scene ii')).toBe('Act three, Scene two');
    expect(speakableLit('in Act IV')).toBe('in Act four');
    expect(speakableLit('Act I opens the play')).toBe('Act one opens the play');
    expect(speakableLit('Stanza II and Canto IV')).toBe('Stanza two and Canto four');
    expect(speakableLit('Scene 3')).toBe('Scene 3');
  });
  it('spells literary abbreviations and expands LM and e.g.', () => {
    expect(speakableLit('Use the PEE format')).toBe('Use the P E E format');
    expect(speakableLit('rhyme scheme ABAB or ABCB')).toBe('rhyme scheme A B A B or A B C B');
    expect(speakableLit('as cited in the LM')).toBe('as cited in the learner manual');
    expect(speakableLit('folk tales, e.g. Ananse stories, etc.')).toBe('folk tales, for example Ananse stories, et cetera');
  });
  it('leaves other subjects and ordinary words unchanged', () => {
    expect(speakableLit('Article IV and Charles III')).toBe('Article IV and Charles the third');
    expect(speakableLit('Henry VIII and World War II')).toBe('Henry the eighth and World War Two');
    expect(literatureToSpeech('I am a civil mix of ideas')).toBe('I am a civil mix of ideas');
    expect(speakableLit('Dr. Kwame Nkrumah met Dr Kofi Annan')).toBe('Dr. Kwame N-krumah met Dr Kofi Annan');
    expect(speakableLit('Part I of the report')).toBe('Part I of the report');
  });
  it('reads ranges of dramatic references', () => {
    expect(speakableLit('Acts II–IV')).toBe('Acts two to four');
    expect(speakableLit('Scenes i and iii')).toBe('Scenes one and three');
    expect(speakableLit('Act II, Scene iv')).toBe('Act two, Scene four');
  });
  it('pronounces literary terms', () => {
    expect(speakableLit('The dénouement uses a deus ex machina.')).toBe('The day-noo-mahn uses a day-us ex mah-ki-nah.');
    expect(speakableLit('Soliloquy, onomatopoeia and haiku')).toBe('so-lil-oh-kwee, on-oh-mat-oh-pee-ah and high-koo');
    expect(speakableLit('A 5-7-5 syllable pattern')).toBe('A five, seven, five syllable pattern');
  });
  it('reads dates and years', () => {
    expect(speakableLit('December 17, 1903')).toBe('December the seventeenth, nineteen oh three');
    expect(speakableLit('6 March 1957')).toBe('the sixth of March, nineteen fifty-seven');
    expect(speakableLit('Published in 2005.')).toBe('Published in two thousand and five.');
    expect(speakableLit('John Donne (1572–1631)')).toBe('John Donne (fifteen seventy-two to sixteen thirty-one)');
    expect(speakableLit('during the 1930s')).toBe('during the nineteen thirties');
    expect(speakableLit('a book of 1500 words')).toBe('a book of 1500 words');
  });
  it('expands literary abbreviations and references', () => {
    expect(speakableLit('See p. 30, pp. 96–105, ll. 4–8 and Fig. 4.6.')).toBe('See page 30, pages 96 to 105, lines 4 to 8 and figure 4.6.');
    expect(speakableLit('Drama vs. prose, 1st-person and 3rd-person POV')).toBe('Drama versus prose, first-person and third-person point of view');
    expect(speakableLit('Rhyme scheme: abab cdcd efef gg')).toBe('Rhyme scheme: A B A B, C D C D, E F E F, G G');
    expect(speakableLit('Use the STEAL method')).toBe('Use the S T E A L method');
    expect(speakableLit('Lines 1-4')).toBe('Lines 1 to 4');
    expect(speakableLit('ABAB CDCD EFEF GG rhyme scheme')).toBe('A B A B, C D C D, E F E F, G G rhyme scheme');
  });
  it('applies literature speech only to Literature in English lessons', () => {
    expect(isLiteratureLesson({ moduleKey: 'S-LITENG-Y1.S1.SS1.CS1.LI1' })).toBe(true);
    expect(isLiteratureLesson({ body: { sourceDocuments: [{ title: 'Literature-In-English_New_LM_Y1_Section 1_Learner Edition' }] } })).toBe(true);
    expect(isLiteratureLesson({ moduleKey: 'S-HIST-Y1.S1.SS1.CS1.LI1' })).toBe(false);
    expect(isLiteratureLesson({})).toBe(false);
    expect(speakable('Published in 1957.')).toBe('Published in 1957.');
  });
});
