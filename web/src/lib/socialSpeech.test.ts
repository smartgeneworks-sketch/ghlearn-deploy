import { describe, it, expect } from 'vitest';
import { socialToSpeech } from './socialSpeech';
import { speakable } from '../components/Listen';
describe('social studies speech', () => {
  it('reads cedis, ranges, circa and abbreviations', () => {
    expect(socialToSpeech('GH₵ 50 and GH¢1')).toBe('50 Ghana cedis and 1 Ghana cedi');
    expect(socialToSpeech('From 1957–1966')).toBe('From 1957 to 1966');
    expect(socialToSpeech('the 18th–19th centuries, c. 1750')).toBe('the 18th to 19th centuries, circa 1750');
    expect(socialToSpeech('The AU, ECOWAS and GES')).toBe('The A U, Ecowas and G E S');
    expect(socialToSpeech('NGOs and SSNIT in Tamale')).toBe("N G O's and Snit in Tah-mah-leh");
    expect(socialToSpeech('WHO WE ARE')).toBe('WHO WE ARE');
    expect(socialToSpeech('Ghana became independent on 6th March, 1957.')).toBe('Ghana became independent on 6th March, 1957.');
    expect(socialToSpeech('Kumasi, Sekondi-Takoradi and Bolgatanga')).toBe('Kumasi, Sekondi-Takoradi and Bolgatanga');
  });
  it('is used by the Listen buttons and leaves science untouched', () => {
    expect(speakable('In 1957, ECOWAS')).toBe('In 1957, Ecowas');
    expect(speakable('The AU, CO and GES')).toBe('The A U, CO and G E S');
    expect(speakable('H₂O at 25 °C')).toContain('degrees Celsius');
  });
  it('reads Government constitutional articles, clauses and civic abbreviations', () => {
    expect(socialToSpeech('Article 78(1) and Art. 93(2)(a)')).toBe('Article 78, clause 1 and Article 93, clause 2, paragraph a');
    expect(speakable('Under Article 125(3), the EC, CHRAJ and MPs act within the law.')).toBe("Under Article 125, clause 3, the E C, Chraj and M P's act within the law.");
    expect(speakable('ECOWAS, AU, EU, UNO and MMDAs')).toBe("Ecowas, A U, E U, U N O and M M D A's");
    expect(speakable('Article IV and Charles III')).toBe('Article IV and Charles the third');
  });
  it('reads Business Management terms, abbreviations, currency, and ratios', () => {
    expect(socialToSpeech('SWOT and PESTEL help SMEs, SOEs, and MNCs.')).toBe("Swot and Pestel help S M E's, S O E's, and M N C's.");
    expect(socialToSpeech('Kasapreko Ltd. and GCB PLC report to GRA, SSNIT, BoG, and GSE.')).toBe('Kasapreko Limited and G C B P L C report to G R A, Snit, B o G, and G S E.');
    expect(socialToSpeech('HR, CSR, CEO, B2B, B2C, and the 7Ps at a 2:1 ratio')).toBe("H R, C S R, C E O, B to B, B to C, and the 7 P's at a 2 to 1 ratio");
    expect(speakable('GH₵ 1,250.50 profit (15% margin) using ICT and CRM')).toBe('1,250 Ghana cedis 50 pesewas profit (15 percent margin) using I C T and C R M');
  });
  it('reads Financial Accounting abbreviations, placeholder years and debit/credit markers', () => {
    expect(socialToSpeech('FIFO, LIFO and AVCO; IAS 1, IFRS and GAAP')).toBe('fifo, lifo and avco; I A S 1, I F R S and gap');
    expect(socialToSpeech('ABC costing uses OAR, COGS, WIP, BEP, PAYE, NPV, IRR and ICAG')).toBe('ABC costing uses O A R, C O G S, W I P, B E P, P A Y E, N P V, I R R and I C A G');
    expect(speakable('Paid Ven by cheque (Dr Ven, Cr Bank)')).toBe('Paid Ven by cheque (debit Ven, credit Bank)');
    expect(speakable('Debit Side (Dr.) and Credit Side (Cr.)')).toBe('Debit Side (debit) and Credit Side (credit)');
    expect(speakable("Journal entries:\n1. Dr Suspense GH¢1,000; Cr Sammy's A/c GH¢1,000")).toBe("Journal entries: 1. debit Suspense 1,000 Ghana cedis; credit Sammy's account 1,000 Ghana cedis");
    expect(speakable('GH¢1,260 Cr - GH¢400 Dr')).toBe('1,260 Ghana cedis credit - 400 Ghana cedis debit');
    expect(speakable('balances on 1 July 20X1 and 31 December 20X5')).toBe('balances on 1 July 20 X 1 and 31 December 20 X 5');
  });
  it('leaves doctor titles unchanged', () => {
    expect(speakable('Dr. Kwame Nkrumah met Dr Kofi Annan and Dr. Mensah')).toBe('Dr. Kwame N-krumah met Dr Kofi Annan and Dr. Mensah');
    expect(speakable('The doctor, Dr. Owusu, signed')).toBe('The doctor, Dr. Owusu, signed');
  });
});
