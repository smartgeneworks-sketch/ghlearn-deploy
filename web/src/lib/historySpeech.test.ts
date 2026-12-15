import { describe, it, expect } from 'vitest';
import { historyToSpeech } from './historySpeech';
import { speakable } from '../components/Listen';
describe('history speech', () => {
  it('reads eras, decades, Roman numerals in names and world wars', () => {
    expect(speakable('Pre-Historic Ghana (50,000 BCE to 700 CE)')).toBe('Pre-Historic Ghana (50,000 before the Common Era to 700 of the Common Era)');
    expect(speakable('in 31 BC and AD 1500')).toBe('in 31 before Christ and Anno Domini 1500');
    expect(speakable('the 1st century AD')).toBe('the 1st century Anno Domini');
    expect(speakable('in the 1960s and 1970s')).toBe("in the 1960's and 1970's");
    expect(speakable('the 1960s–1970s')).toBe("the 1960's to 1970's");
    expect(speakable('Henry VIII and Charles II')).toBe('Henry the eighth and Charles the second');
    expect(speakable('before and after WWII')).toBe('before and after World War Two');
    expect(speakable('nationalist movements before the WWI')).toBe('nationalist movements before the World War One');
  });
  it('leaves circa, centuries, year ranges and labels alone', () => {
    expect(speakable('c. 1450')).toBe('circa 1450');
    expect(speakable('the 15th century')).toBe('the 15th century');
    expect(speakable('Berlin Conference of 1884–1885')).toBe('Berlin Conference of 1884 to 1885');
    expect(historyToSpeech('Section II and Part I')).toBe('Section II and Part I');
    expect(speakable('5 s')).toBe('5 seconds');
  });
});
