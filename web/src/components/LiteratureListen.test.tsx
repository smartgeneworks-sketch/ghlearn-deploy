import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ModuleReader } from '../pages/Modules';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('Literature Listen button in the module reader', () => {
  it.each([
    ['S-LITENG-Y1.S1.SS1.CS1.LI1', 'Drama. Read Act two Scene three with P E E.'],
    ['S-MATH-Y1.S1.SS1.CS1.LI1', 'Drama. Read Act the second Scene iii with PEE.'],
  ])('reads %s with the appropriate speech rules', async (moduleKey, expected) => {
    const spoken: string[] = [];
    const originalS = Object.getOwnPropertyDescriptor(window, 'speechSynthesis');
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      speak: (u: { text: string }) => spoken.push(u.text), cancel: () => {}, addEventListener: () => {}, removeEventListener: () => {}, getVoices: () => [],
    } });
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text; } });
    try {
      const r = { _id: 'r1', body: { sections: [{ key: 'D', title: 'Drama', content: 'Read Act II Scene iii with PEE.' }] } };
      Object.assign(r, { moduleKey });
      render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><ModuleReader r={r} progress={null} subjectId="s1" /></MemoryRouter></QueryClientProvider>);
      fireEvent.click(await screen.findByRole('button', { name: /^Listen to section D/ }));
      expect(spoken.join(' ')).toBe(expected);
    } finally {
      cleanup();
      if (originalS) Object.defineProperty(window, 'speechSynthesis', originalS);
      else delete (window as any).speechSynthesis;
    }
  });
});
