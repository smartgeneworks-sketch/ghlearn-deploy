import { describe, it, expect } from 'vitest';
import { speakable } from '../components/Listen';

describe('geography speech', () => {
  it('reads latitude and longitude', () => {
    expect(speakable('Ghana lies between latitudes 4°N and 11°N.')).toBe('Ghana lies between latitudes 4 degrees north and 11 degrees north.');
    expect(speakable('The Prime Meridian (0°) passes near Tema; Accra is at 5°36′N, 0°12′W.')).toBe('The Prime Meridian (0 degrees) passes near Tema; Accra is at 5 degrees 36 minutes north, 0 degrees 12 minutes west.');
    expect(speakable('The Tropic of Cancer is at 23½°N and the Equator at 0°.')).toBe('The Tropic of Cancer is at 23 and a half degrees north and the Equator at 0 degrees.');
    expect(speakable('between 4°30′N–11°N')).toBe('between 4 degrees 30 minutes north to 11 degrees north');
    expect(speakable('1°E and 3°W')).toBe('1 degree east and 3 degrees west');
  });
  it('reads quadrant and three-figure bearings', () => {
    expect(speakable('A line on a bearing of N45°E meets S30°W.')).toBe('A line on a bearing of north 45 degrees east meets south 30 degrees west.');
    expect(speakable('Measure the bearing 045° and the back bearing of 225°.')).toBe('Measure the bearing zero four five degrees and the back bearing of two two five degrees.');
    expect(speakable('Turn through 90° to face the slope.')).toBe('Turn through 90 degrees to face the slope.');
  });
  it('reads compass points', () => {
    expect(speakable('The NE trade winds and the SW monsoon.')).toBe('The north east trade winds and the south west monsoon.');
    expect(speakable('A valley running NE–SW')).toBe('A valley running north east to south west');
    expect(speakable('Add 2 N of force')).toBe('Add 2 newtons of force');
  });
  it('reads map scales', () => {
    expect(speakable('Scale 1:50,000 means 1 cm represents 500 m.')).toBe('Scale 1 to 50,000 means 1 cm represents 500 m.'.replace('1 cm', '1 centimetre').replace('500 m', '500 metres'));
    expect(speakable('The map is drawn at 1 : 250 000.')).toBe('The map is drawn at 1 to 250 000.');
    expect(speakable('At a scale of $1 : 25{,}000$, measure.')).toBe('At a scale of 1 to 25,000, measure.');
    expect(speakable('The RF is 1/50,000.')).toBe('The RF is 1 over 50,000.');
    expect(speakable('Meet at 10:30 and read 1:30.')).toBe('Meet at 10:30 and read 1:30.');
  });
  it('reads areas, rates, temperature, pressure and rainfall', () => {
    expect(speakable('Ghana covers 238,535 km².')).toBe('Ghana covers 238,535 square kilometres.');
    expect(speakable('Density was 129 persons/km² in 2021.')).toBe('Density was 129 persons per square kilometre in 2021.');
    expect(speakable('Annual rainfall is 1,200–1,500 mm, about 1,300 mm/year, at 27 °C.')).toBe('Annual rainfall is 1,200 to 1,500 millimetres, about 1,300 millimetres per year, at 27 degrees Celsius.');
    expect(speakable('Pressure fell to 1013 hPa and 990 mb on 25 ha.')).toBe('Pressure fell to 1013 hectopascals and 990 millibars on 25 hectares.');
    expect(speakable('Birth rate 30‰ and 45%.')).toBe('Birth rate 30 per thousand and 45 percent.');
  });
  it('spells the abbreviations', () => {
    expect(speakable('GPS, GIS and the ITCZ at GMT.')).toBe('G P S, G I S and the I T C Z at G M T.');
  });
});
