import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { Listen } from './Listen';

describe('French Listen component', () => {
  const spoken: { text: string; lang: string }[] = [];

  afterEach(cleanup);

  beforeEach(() => {
    spoken.length = 0;
    class MockUtterance {
      text: string;
      lang = '';
      voice: any = null;
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(t: string) { this.text = t; }
    }
    (window as any).SpeechSynthesisUtterance = MockUtterance;
    (window as any).speechSynthesis = {
      getVoices: () => [
        { lang: 'en-GB', name: 'Google UK English Female' },
        { lang: 'fr-FR', name: 'Google français' },
      ],
      speak: vi.fn((u: any) => {
        spoken.push({ text: u.text, lang: u.lang });
        u.onend?.();
      }),
      cancel: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });

  it('uses fr-FR voice for French phrases and en-GB for English explanations when french=true', () => {
    const { getByRole } = render(
      <Listen french text={'Use "Bonjour, M. Mensah" to greet politely.'} label="greeting" />
    );
    fireEvent.click(getByRole('button'));
    expect(spoken.some((u) => u.lang === 'fr-FR' && u.text.includes('Bonjour, Monsieur Mensah'))).toBe(true);
    expect(spoken.some((u) => u.lang === 'en-GB' && u.text.includes('greet politely'))).toBe(true);
  });

  it('keeps en-GB voice when french=false', () => {
    const { getByRole } = render(
      <Listen text={'Bonjour, M. Mensah'} label="greeting" />
    );
    fireEvent.click(getByRole('button'));
    expect(spoken.every((u) => u.lang === 'en-GB')).toBe(true);
  });
});
