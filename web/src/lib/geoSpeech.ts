/**
 * Geography notation -> words for speech synthesis: latitude and longitude (5°N, 1°30′W), quadrant bearings (N45°E),
 * three-figure bearings (045°), compass points (NE, SSW), map scales (1:50,000), rates per area or time
 * (250 persons/km², 1,200 mm/year), pressure (1013 hPa), land area (hectares) and the abbreviations a voice would
 * otherwise read as words (GPS, GIS, ITCZ, GMT). It runs before the general maths/science rules, which would turn the
 * degree sign into "degrees N" and leave "1:50,000" as a time-like token.
 */
const POINT: Record<string, string> = { N: 'north', S: 'south', E: 'east', W: 'west', NE: 'north east', NW: 'north west', SE: 'south east', SW: 'south west',
  NNE: 'north north east', ENE: 'east north east', ESE: 'east south east', SSE: 'south south east', SSW: 'south south west', WSW: 'west south west', WNW: 'west north west', NNW: 'north north west' };
const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const deg = (n: string) => `${n} ${n === '1' ? 'degree' : 'degrees'}`;
const GEO_ABBR = /\b(GPS|GIS|GNSS|ITCZ|GMT|UTC|UTM|DEM|GSS|GLSS|GGA|SRTM|NDVI|GMet)\b/g;
const PRIME = '[′\'’]'; const DPRIME = '[″"”]';
export function geographyToSpeech(t: string): string {
  let s = String(t ?? '');
  // Quadrant bearings: N45°E, S 30° W (also after the degree conversion above has not touched them: the compass letter comes first)
  s = s.replace(/\b([NS])\s?(\d{1,2}(?:\.\d+)?)\s?°\s?([EW])\b/g, (_m, a: string, d: string, b: string) => `${POINT[a]} ${deg(d)} ${POINT[b]}`);
  // Latitude / longitude: 5°N, 1°30′W, 6°12′30″N, 23½°N, 0.2° W
  s = s.replace(new RegExp(`(\\d+(?:\\.\\d+)?)(½)?\\s?°\\s?(?:(\\d{1,2})\\s?${PRIME}\\s?(?:(\\d{1,2})\\s?${DPRIME}\\s?)?)?([NSEW])\\b`, 'g'),
    (_m, d: string, half: string | undefined, mi: string | undefined, se: string | undefined, p: string) => `${deg(d)}${half ? ' and a half' : ''}${mi ? ` ${mi} ${mi === '1' ? 'minute' : 'minutes'}` : ''}${se ? ` ${se} ${se === '1' ? 'second' : 'seconds'}` : ''} ${POINT[p]}`
      .replace(/^(\d+(?:\.\d+)?) degrees and a half/, (_x, d2) => `${d2} and a half degrees`));
  // Three-figure bearings are read digit by digit: 045° -> "zero four five degrees"; 135° after the word bearing/azimuth too.
  const figures = (d: string) => d.split('').map((c) => DIGITS[Number(c)]).join(' ');
  s = s.replace(/\b(0\d\d)\s?°/g, (_m, d: string) => `${figures(d)} degrees`);
  s = s.replace(/\b((?:bearings?|azimuths?)\b[^.;!?\d]{0,25}?)([1-3]\d\d)\s?°/gi, (_m, pre: string, d: string) => `${pre}${figures(d)} degrees`);
  // Ranges across a degree phrase: "4 degrees north – 11 degrees north" -> "... north to 11 degrees ..."
  s = s.replace(/\b(north|south|east|west)\s?[–—-]\s?(?=\d)/g, '$1 to ');
  // Compass abbreviations of two or three letters.
  s = s.replace(/\b(NNE|ENE|ESE|SSE|SSW|WSW|WNW|NNW|NE|NW|SE|SW)\b(?:\s?[–—-]\s?(NNE|ENE|ESE|SSE|SSW|WSW|WNW|NNW|NE|NW|SE|SW)\b)?/g,
    (_m, a: string, b?: string) => (b ? `${POINT[a]} to ${POINT[b]}` : POINT[a]));
  // Map scales and representative fractions: 1:50,000, 1 : 250 000, 1/50,000
  s = s.replace(/\b1\s?:\s?(\d{1,3}(?:(?:,\s?|\s)\d{3})+|\d{3,})\b/g, (_m, n: string) => `1 to ${n.replace(/,\s/, ',')}`).replace(/\b1\s?\/\s?(\d{1,3}(?:,\d{3})+|\d{4,})\b/g, '1 over $1');
  // Numeric ranges before a unit, degree or percent sign: 1,200–1,500 mm
  s = s.replace(/(\d[\d,.]*)\s?[–—]\s?(\d[\d,.]*)(?=\s?(?:mm|cm|m|km|ha|hPa|mb|°|%|‰|km²|m²|metres|kilometres)\b|\s?[°%‰²])/g, '$1 to $2');
  // Rates per area or time: persons/km², 1,200 mm/year, 30‰
  s = s.replace(/\b(persons?|people|inhabitants|households|settlements|farms)\s?\/\s?(km|m|ha)\s?(?:²|\^2)/gi, (_m, w: string, u: string) => `${w} per square ${u === 'km' ? 'kilometre' : u === 'm' ? 'metre' : 'hectare'}`);
  s = s.replace(/\bper\s+(km|m)\s?(?:²|\^2)/gi, (_m, u: string) => `per square ${u === 'km' ? 'kilometre' : 'metre'}`);
  s = s.replace(/(\d[\d,.]*)\s?(mm|cm|m|km|°C|t|kg)\s?\/\s?(year|yr|month|day|hour|season|ha)\b/g, (_m, n: string, u: string, p: string) => {
    const unit: Record<string, string> = { mm: 'millimetres', cm: 'centimetres', m: 'metres', km: 'kilometres', '°C': 'degrees Celsius', t: 'tonnes', kg: 'kilograms' };
    return `${n} ${unit[u]} per ${p === 'yr' ? 'year' : p === 'ha' ? 'hectare' : p}`; });
  s = s.replace(/(\d[\d,.]*)\s?‰/g, '$1 per thousand');
  s = s.replace(/(\d[\d,.]*)\s?hPa\b/g, '$1 hectopascals').replace(/(\d[\d,.]*)\s?mb\b/g, '$1 millibars').replace(/(\d[\d,.]*)\s?ha\b/g, (_m, n: string) => `${n} ${n === '1' ? 'hectare' : 'hectares'}`);
  s = s.replace(GEO_ABBR, (_m, a: string) => (a === 'GMet' ? 'G Met' : a.split('').join(' ')));
  return s;
}
