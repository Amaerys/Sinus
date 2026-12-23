/* Drawn signs in place of emojis (the family's quiet set: four steps of the page's ink, no colour of its own).
   The drawings are made elsewhere and copied whole: never edit a path here, replace the block between the two marks.
   sgn(key,words) = a drawing, then the words. Keys are the names in PRINT; new screens use these or plain words, never an emoji. */
const SIGNS_=(()=>{
/* drawings start */
// The quiet set of drawings for Sinus: the shapes of the family's Seventies print in four steps of the page's own ink, with no colour
// of their own, so that the only colour on a screen is a warning. Own drawings, made by a script from one shared source.
// A drawing is parts with "|" between: a step 1 (strongest) to 4 (faintest), then ":" and an SVG path; "/2.4" after the step makes it a line.
// C is the colour of the words around it: the four warning signs (warn, stop, info, siren) are only that, so a warning keeps its colour.
// The steps come from the look: they mix --ink into --surface, so they fit light and dark by themselves. A look may set --art-1 to --art-4.
const BOX = '0 0 48 48';
const mix = (p) => `color-mix(in srgb, var(--ink, #1f1a16) ${p}%, var(--surface, #fff))`;
const INK = { 1: mix(78), 2: mix(52), 3: mix(38), 4: mix(23) };
const part = (s) => { const i = s.indexOf(':'), k = s[0], c = k === 'C' ? 'currentColor' : `var(--art-${k}, ${INK[k]})`, w = s.slice(2, i), d = s.slice(i + 1); return w ? `<path d="${d}" style="fill:none;stroke:${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" style="fill:${c}" fill-rule="${k === 'C' ? 'evenodd' : 'nonzero'}"/>`; };
const PRINT = {
  warn: 'C:M24 4C25.500 4 26.800 4.800 27.600 6.200L45 37C46.800 40.200 44.800 43.500 41.200 43.500H6.800C3.200 43.500 1.200 40.200 3 37L20.400 6.200C21.200 4.800 22.500 4 24 4ZM21.500 16L22.300 29.500H25.700L26.500 16ZM24 32.500A2.600 2.600 0 1 0 24 37.700A2.600 2.600 0 1 0 24 32.500Z',
  stop: 'C:M24 3A21 21 0 1 0 24 45A21 21 0 1 0 24 3ZM12 20.500H36V27.500H12Z',
  info: 'C:M24 3A21 21 0 1 0 24 45A21 21 0 1 0 24 3ZM21.500 21H26.500V35.500H21.500ZM24 11.700A2.900 2.900 0 1 0 24 17.500A2.900 2.900 0 1 0 24 11.700Z',
  play: '2:M11 7C11 4.5 13.5 3 15.7 4.3L40 20.7C42.5 22.3 42.5 25.7 40 27.3L15.7 43.7C13.5 45 11 43.5 11 41Z',
  pause: '2:M12 5H17.5Q20.5 5 20.5 8V40Q20.5 43 17.5 43H12Q9 43 9 40V8Q9 5 12 5ZM30.5 5H36Q39 5 39 8V40Q39 43 36 43H30.5Q27.5 43 27.5 40V8Q27.5 5 30.5 5Z',
  sun: '4/3.6:M41.5 24L45.5 24M36.4 36.4L39.2 39.2M24 41.5L24 45.5M11.6 36.4L8.8 39.2M6.5 24L2.5 24M11.6 11.6L8.8 8.8M24 6.5L24 2.5M36.4 11.6L39.2 8.8|1:M10.5 24A13.5 13.5 0 1 0 37.5 24A13.5 13.5 0 1 0 10.5 24Z|2:M14.3 24A9.7 9.7 0 1 0 33.7 24A9.7 9.7 0 1 0 14.3 24Z|4:M18.2 24A5.8 5.8 0 1 0 29.8 24A5.8 5.8 0 1 0 18.2 24Z',
  heartorgan: '1:M19 13C19 8 21 5 25 4C30 3 33 6 33 10V17H20Z|3/3.6:M33 13H38C40.5 13 42 11.5 42 9|2:M20 15C10 13 5 21 7.5 30C10 39 20 45 27 45C36 42 43 34 41.5 25C40.5 17 32 13 26 16.5C24 15.5 22 15 20 15Z|4/2.6:M15 24C15 32 19 37.5 26 40M26 17C23 23 25 31 32 35',
  heart: '1:M24 43C12 34.5 4 27 4 17.5C4 10.5 9 6 14.5 6C18.5 6 22 8 24 11.5C26 8 29.5 6 33.5 6C39 6 44 10.5 44 17.5C44 27 36 34.5 24 43Z|3:M24 34C16 28 11 23 11 17.5C11 14 13 12.5 15 12.5C19 12.5 21.5 15 24 19C26.5 15 29 12.5 33 12.5C35 12.5 37 14 37 17.5C37 23 32 28 24 34Z',
  bolt: '1:M29 2L8 27L21 27L18 46L40 19L27 19Z|3:M29 2L18.5 14.5L26 14.5L16 27L21 27L18 46L24 38.5L27 24L33 19L27 19Z',
  journal: '2:M12 3H37Q41 3 41 7V41Q41 45 37 45H12Q8 45 8 41V7Q8 3 12 3Z|1:M11 3H12.5Q15.5 3 15.5 6V42Q15.5 45 12.5 45H11Q8 45 8 42V6Q8 3 11 3Z|3:M20 20A8 8 0 1 0 36 20A8 8 0 1 0 20 20Z|3:M20 20A8 8 0 0 0 36 20Z|4:M22.5 33H33.5Q35 33 35 34.5V34.5Q35 36 33.5 36H22.5Q21 36 21 34.5V34.5Q21 33 22.5 33Z|3:M33 45V36L36 38.5L39 36V45L36 43Z',
  lemon: '3:M5 30C4 19 13 9 25 8C30 7.5 34 8.5 37 10.5C40 8.5 44 9 44.5 11C45 13.5 43 15.5 41.5 16.5C44 25 38 37 26 40C15 42.5 6 38.5 5 30Z|3/2.4:M11 28C11.5 21.5 16 16.5 22 14.5|1:M36 9C36 4 40.5 1.5 45 2.5C45 7 41.5 10.5 36 9Z',
  search: '2:M3.5 20A16.5 16.5 0 1 0 36.5 20A16.5 16.5 0 1 0 3.5 20Z|3:M9 20A11 11 0 1 0 31 20A11 11 0 1 0 9 20Z|4/2.6:M14 20C14 16.5 16.5 14 20 14|1/7:M32.5 32.5L42.5 42.5',
  belt: '1/4.6:M14 6C26 6 34 14 34 24C34 34 26 42 14 42C6 42 3 36 3 30V18C3 12 6 6 14 6Z|3:M7 17A7 7 0 1 0 21 17A7 7 0 1 0 7 17ZM8 32A6 6 0 1 0 20 32A6 6 0 1 0 8 32Z|2:M25 24A9 9 0 1 0 43 24A9 9 0 1 0 25 24Z|4:M31 24A3 3 0 1 0 37 24A3 3 0 1 0 31 24Z',
  bin: '2:M9 14H39L36 42C35.7 44 34.5 45 32.5 45H15.5C13.5 45 12.3 44 12 42Z|4/2.8:M18.5 21L19.5 38M24 21V38M29.5 21L28.5 38|1:M8.2 8H39.8Q43 8 43 11.2V11.3Q43 14.5 39.8 14.5H8.2Q5 14.5 5 11.3V11.2Q5 8 8.2 8ZM19 3H29Q31 3 31 5V8Q31 10 29 10H19Q17 10 17 8V5Q17 3 19 3Z',
  out: '3/4.2:M22 9H10C7 9 5 11 5 14V38C5 41 7 43 10 43H34C37 43 39 41 39 38V26|1/5:M21 27L38 10|1:M27 4L44 4L44 21Z',
  gear: '1:M39.5 20.2L44.7 20.7L44.7 27.4L39.5 27.8L37.7 32.3L41 36.3L36.3 41L32.3 37.7L27.8 39.5L27.4 44.7L20.7 44.7L20.2 39.5L15.7 37.7L11.7 41L7 36.3L10.3 32.3L8.5 27.8L3.3 27.4L3.3 20.7L8.5 20.2L10.3 15.7L7 11.7L11.7 7L15.7 10.3L20.2 8.5L20.7 3.3L27.4 3.3L27.8 8.5L32.3 10.3L36.3 7L41 11.7L37.7 15.7Z|4:M16 24A8 8 0 1 0 32 24A8 8 0 1 0 16 24Z|2:M20 24A4 4 0 1 0 28 24A4 4 0 1 0 20 24Z',
  flask: '3:M18 4H30V18L42 39C43.5 42 42 45 38.5 45H9.5C6 45 4.5 42 6 39L18 18Z|1:M13.5 27H34.5L41.5 39.5C43 42.5 41.5 45 38.5 45H9.5C6.5 45 5 42.5 6.5 39.5Z|4:M16.4 34A2.6 2.6 0 1 0 21.6 34A2.6 2.6 0 1 0 16.4 34ZM25.9 38A2.1 2.1 0 1 0 30.1 38A2.1 2.1 0 1 0 25.9 38ZM25.3 31.5A1.7 1.7 0 1 0 28.7 31.5A1.7 1.7 0 1 0 25.3 31.5Z|2:M17.7 2.5H30.3Q32.5 2.5 32.5 4.7V4.8Q32.5 7 30.3 7H17.7Q15.5 7 15.5 4.8V4.7Q15.5 2.5 17.7 2.5Z',
  people: '3:M26 14A7 7 0 1 0 40 14A7 7 0 1 0 26 14Z|2:M20 43C20 29 25.2 23 33 23C40.8 23 46 29 46 43Z|4:M8 15A8 8 0 1 0 24 15A8 8 0 1 0 8 15Z|1:M2 44C2 30.7 7.6 25 16 25C24.4 25 30 30.7 30 44Z',
  book: '4:M24 13C18 8 10 7.5 3 9V38C10 36.5 18 37.5 24 42Z|3:M24 13C30 8 38 7.5 45 9V38C38 36.5 30 37.5 24 42Z|3:M24 21.5C31 16 38 15 45 16V22.5C38 21.5 31 22.5 24 28Z|2:M24 28C31 22.5 38 21.5 45 22.5V29C38 28 31 29 24 34.5Z|2:M9 19A4.5 4.5 0 1 0 18 19A4.5 4.5 0 1 0 9 19Z|1/2.2:M8 29.5C12.5 29 16 29.7 19.5 31.5|1:M3 38C10 36.5 18 37.5 24 42C30 37.5 38 36.5 45 38V41.5C38 40 30 41 24 45.5C18 41 10 40 3 41.5Z',
  books: '1:M6 8H12Q14 8 14 10V42Q14 44 12 44H6Q4 44 4 42V10Q4 8 6 8Z|3:M17 4H23Q25 4 25 6V42Q25 44 23 44H17Q15 44 15 42V6Q15 4 17 4Z|3:M4 14H14V18H4ZM15 33H25V37H15Z|2:M28 9L37 6.5L47 42L38 44.5Z|4:M29.3 14L38.3 11.5L39.4 15.3L30.4 17.8Z',
  target: '1:M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24Z|4:M8 24A16 16 0 1 0 40 24A16 16 0 1 0 8 24Z|2:M12.5 24A11.5 11.5 0 1 0 35.5 24A11.5 11.5 0 1 0 12.5 24Z|3:M18 24A6 6 0 1 0 30 24A6 6 0 1 0 18 24Z',
  moon: '4:M30 4.5C16 3 5 12.5 5 25C5 37 15 45.5 27 44C34 43 39.5 39 42.5 33C28 36.5 18 21 30 4.5Z|2:M25.5 6C15 8 9 16 9.5 25.5C10 34.5 17 41 26 41C20 38.5 16.5 34 15.5 27C14.3 18.5 18 11 25.5 6Z|1:M37 11Q37 17 43 17Q37 17 37 23Q37 17 31 17Q37 17 37 11Z',
  ruler: '3:M2.8 33.9L33.9 2.8L45.2 14.1L14.1 45.2Z|1/2.4:M7 29.7L12 34.6M11.3 25.4L14.5 28.6M15.5 21.2L20.5 26.1M19.8 16.9L22.9 20.1M24 12.7L29 17.6M28.2 8.4L31.4 11.6',
  stethoscope: '1/3.6:M11 5H8C6.5 5 6 6 6 7.5V15C6 22 10.5 26.5 16.5 26.5C22.5 26.5 27 22 27 15V7.5C27 6 26.5 5 25 5H22|1/3.6:M16.5 27V33C16.5 40 21 43.5 27 43.5C33 43.5 37.5 40 37.5 33V28|2:M30.5 22.5A7 7 0 1 0 44.5 22.5A7 7 0 1 0 30.5 22.5Z|4:M34.3 22.5A3.2 3.2 0 1 0 40.7 22.5A3.2 3.2 0 1 0 34.3 22.5Z',
  clock: '2:M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24Z|4:M8 24A16 16 0 1 0 40 24A16 16 0 1 0 8 24Z|1/3.2:M24 14V24.5L31 29',
  camera: '1:M17 9L20 5H28L31 9H40C43 9 45 11 45 14V37C45 40 43 42 40 42H8C5 42 3 40 3 37V14C3 11 5 9 8 9Z|3:M3 17H45V21H3Z|4:M12.5 26A11.5 11.5 0 1 0 35.5 26A11.5 11.5 0 1 0 12.5 26Z|2:M16 26A8 8 0 1 0 32 26A8 8 0 1 0 16 26Z|3:M18.9 23.5A2.6 2.6 0 1 0 24.1 23.5A2.6 2.6 0 1 0 18.9 23.5Z',
  pulse: '1:M24 43C12 34.5 4 27 4 17.5C4 10.5 9 6 14.5 6C18.5 6 22 8 24 11.5C26 8 29.5 6 33.5 6C39 6 44 10.5 44 17.5C44 27 36 34.5 24 43Z|3/3:M5 23H15L19 15L25 31L29 23H43',
  pen: '3:M33 4L44 15L17 42L3 45L6 31Z|4:M33 4L38.5 9.5L11 37L6 31Z|2:M33 4L44 15L39.5 19.5L28.5 8.5Z|1:M4.3 38.5L9.5 43.6L3 45Z',
  check: '1:M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24Z|3/4.6:M14 25L21 32L34.5 17',
  done: '1:M13 5H35Q43 5 43 13V35Q43 43 35 43H13Q5 43 5 35V13Q5 5 13 5Z|3/4.6:M14 25L21 32L34.5 17',
  cross: '2/8:M11 11L37 37M37 11L11 37',
  repeat: '1/4.4:M7 26C7 15 14 9 23 9H35|1:M32 1.5L44 9L32 16.5Z|3/4.4:M41 22C41 33 34 39 25 39H13|3:M16 31.5L4 39L16 46.5Z',
  star: '1:M24 4L30.5 17.1L44.9 19.2L34.5 29.4L36.9 43.8L24 37L11.1 43.8L13.5 29.4L3.1 19.2L17.5 17.1Z|3:M24 12L28.1 20.3L37.3 21.7L30.7 28.2L32.2 37.3L24 33L15.8 37.3L17.3 28.2L10.7 21.7L19.9 20.3Z',
  trophy: '3/3.6:M12 9H4C4 18 8 23 15 24M36 9H44C44 18 40 23 33 24|4:M11 4H37V16C37 25 31 30 24 30C17 30 11 25 11 16Z|3:M24 4H37V16C37 25 31 30 24 30Z|2:M21.5 29H26.5V37H21.5Z|1:M15 36H33Q35 36 35 38V42Q35 44 33 44H15Q13 44 13 42V38Q13 36 15 36Z',
  download: '1/5:M24 5V27|1:M12 22L36 22L24 35Z|3/4.2:M6 31V38C6 41 7.5 42.5 10.5 42.5H37.5C40.5 42.5 42 41 42 38V31',
  upload: '1/5:M24 33V14|1:M12 18L36 18L24 5Z|3/4.2:M6 31V38C6 41 7.5 42.5 10.5 42.5H37.5C40.5 42.5 42 41 42 38V31',
  folder: '1:M4 12C4 9.5 5.5 8 8 8H17L22 13H40C42.5 13 44 14.5 44 17V37C44 39.5 42.5 41 40 41H8C5.5 41 4 39.5 4 37Z|2:M4 20C4 18.5 5 18 6 18H42C43 18 44 18.5 44 20V37C44 39.5 42.5 41 40 41H8C5.5 41 4 39.5 4 37Z|4:M4 29H44V33H4Z',
  chart: '2:M7.5 25H13.5Q15 25 15 26.5V40.5Q15 42 13.5 42H7.5Q6 42 6 40.5V26.5Q6 25 7.5 25Z|3:M21 15H27Q28.5 15 28.5 16.5V40.5Q28.5 42 27 42H21Q19.5 42 19.5 40.5V16.5Q19.5 15 21 15Z|4:M34.5 6H40.5Q42 6 42 7.5V40.5Q42 42 40.5 42H34.5Q33 42 33 40.5V7.5Q33 6 34.5 6Z|1:M4.5 42H43.5Q45 42 45 43.5V43.5Q45 45 43.5 45H4.5Q3 45 3 43.5V43.5Q3 42 4.5 42Z',
  trend: '1:M4.5 42H43.5Q45 42 45 43.5V43.5Q45 45 43.5 45H4.5Q3 45 3 43.5V43.5Q3 42 4.5 42Z|4:M4 38V32L16 21L26 28L42 9V38Z|2/3.6:M4 32L16 21L26 28L41 10.5|2:M33 6L45 5L44 17Z',
  shuffle: '1/4:M4 13H12C21 13 25 35 34 35H40|3/4:M4 35H12C21 35 25 13 34 13H40|1:M37 28L47 35L37 42Z|3:M37 6L47 13L37 20Z',
  spark: '2:M20 8Q20 26 38 26Q20 26 20 44Q20 26 2 26Q20 26 20 8Z|4:M37 2Q37 11 46 11Q37 11 37 20Q37 11 28 11Q37 11 37 2Z|1:M38 31Q38 38 45 38Q38 38 38 45Q38 38 31 38Q38 38 38 31Z',
  dot: '1:M11 24A13 13 0 1 0 37 24A13 13 0 1 0 11 24Z|3:M18 24A6 6 0 1 0 30 24A6 6 0 1 0 18 24Z',
  calendar: '4:M10 8H38Q43 8 43 13V39Q43 44 38 44H10Q5 44 5 39V13Q5 8 10 8Z|2:M5 13C5 10 7 8 10 8H38C41 8 43 10 43 13V18H5Z|1/3.2:M15 4V12M33 4V12|3:M12.2 23H15.8Q17 23 17 24.2V27.3Q17 28.5 15.8 28.5H12.2Q11 28.5 11 27.3V24.2Q11 23 12.2 23ZM22.2 23H25.8Q27 23 27 24.2V27.3Q27 28.5 25.8 28.5H22.2Q21 28.5 21 27.3V24.2Q21 23 22.2 23ZM12.2 32.5H15.8Q17 32.5 17 33.7V36.8Q17 38 15.8 38H12.2Q11 38 11 36.8V33.7Q11 32.5 12.2 32.5ZM32.2 23H35.8Q37 23 37 24.2V27.3Q37 28.5 35.8 28.5H32.2Q31 28.5 31 27.3V24.2Q31 23 32.2 23Z|3:M22.2 32.5H25.8Q27 32.5 27 33.7V36.8Q27 38 25.8 38H22.2Q21 38 21 36.8V33.7Q21 32.5 22.2 32.5Z',
  brain: '3:M22.5 7C18 3 11 5.5 11 11.5C6 12.5 4 18 6 22C2.5 25.5 3.5 32 8 34C8 40 14 44 19 42C21 41.3 22.5 39.5 22.5 37Z|1:M25.5 7C30 3 37 5.5 37 11.5C42 12.5 44 18 42 22C45.5 25.5 44.5 32 40 34C40 40 34 44 29 42C27 41.3 25.5 39.5 25.5 37Z|1/2.4:M12 17C16 16 18 18.5 18 21.5M10.5 29C14 27.5 17 29 18 32|3/2.4:M36 17C32 16 30 18.5 30 21.5M37.5 29C34 27.5 31 29 30 32',
  graduate: '1:M24 7L47 17.5L24 28L1 17.5Z|2:M10.5 22V33C16 39 32 39 37.5 33V22L24 28Z|4/2.6:M42 19.5V32|4:M39 34.5A3 3.8 0 1 0 45 34.5A3 3.8 0 1 0 39 34.5Z',
  question: '1:M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24Z|3/4:M17 18C17 9.5 31 9.5 31 18C31 23.5 24 23.5 24 29.5|3:M21.3 36.3A2.7 2.7 0 1 0 26.7 36.3A2.7 2.7 0 1 0 21.3 36.3Z',
  bulb: '4:M24 3C34 3 40 10 40 18C40 24 36 27.5 33 32V35H15V32C12 27.5 8 24 8 18C8 10 14 3 24 3Z|2/2.6:M20 34V24L16.5 19M28 34V24L31.5 19|1:M16.5 34H31.5Q33 34 33 35.5V36.5Q33 38 31.5 38H16.5Q15 38 15 36.5V35.5Q15 34 16.5 34ZM19 39H29Q31 39 31 41V41Q31 43 29 43H19Q17 43 17 41V41Q17 39 19 39Z',
};
/** The inside of a drawing (put it in an <svg viewBox="0 0 48 48">), or '' when there is none. */
const drawing = (key) => Object.hasOwn(PRINT, key) ? PRINT[key].split('|').map(part).join('') : '';
/** The same as one ready <svg> string. With a label it speaks to a screen reader; without one it is decoration. */
const printSvg = (key, { size = 24, label = '', cls = '' } = {}) => { const d = drawing(key); return d && `<svg class="art print${cls ? ' ' + cls : ''}" viewBox="${BOX}" width="${size}" height="${size}" focusable="false" ${label ? `role="img" aria-label="${label.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"` : 'aria-hidden="true"'}>${d}</svg>`; };

/** Which drawing stands for which emoji. Saved emojis stay as they are in the data; only what is shown goes through here. */
const SIGNS = `bolt ⚡
pen ✍ ✏
journal 📔 📓 📒
folder 📁 🗂
books 📚
book 📖
calendar 📅 🗓
clock ⏰ 🕘 ⏱
chart 📊
trend 📈
star ⭐
spark ✨ ☄
sun ☀ 🔆 🌞
moon 🌙 😴 💤
stethoscope 🩺 🧑‍⚕ 👩‍⚕ 👨‍⚕
heart ❤ ♥ 💛 🧡 💚 💙 💞 💗
pulse 💓
heartorgan 🫀
brain 🧠
people 🚻 ♂ ♀ 👥 🫂 👯 👨‍👩‍👧
flask 🧪 ⚗ 🧫 🔬
warn ⚠ ‼
stop ⛔ 🛑 🚭
cross ❌
done ✅ ☑
check ✔ ☑2
question ❔
info ℹ
target 🎯 ⚪ ⚫ ⬜ ▪ 🟡 🟠 🟢 🔴 🟣 🟤 🟩
trophy 🏆 🏅 🥇 🥈 🥉
graduate 🎓
search 🔍 🔎
camera 📷 📸
play ▶
pause ⏸
shuffle 🔀
repeat 🔁 🔄 ♻ ↩
download ⬇ 📥
upload ⬆ 📤
out ↗ ↔ ↕ ↖ ↘ ↙
gear ⚙
bulb 💡
bin 🗑
ruler 📏 📐
belt ➰ ➿ 〰
lemon 🍋 🍋‍🟩`;
const FOR = new Map(SIGNS.split('\n').flatMap((l) => { const [k, ...e] = l.split(' '); return e.map((x) => [x, k]); }));
const bare = (e) => e.replace(/[\uFE0E\uFE0F]|[\u{1F3FB}-\u{1F3FF}]/gu, '');
/** The names apps write in the files they share (Citrus contract, section 6), where the drawing has another key. */
const NAMES = { open: 'out', edit: 'pen', date: 'calendar', task: 'done', habit: 'repeat', night: 'moon', lesson: 'graduate', read: 'book', write: 'pen', service: 'gear', settings: 'gear', warning: 'warn' };
/** The key for an emoji, or '' when nothing stands for it (then show a plain dot, or leave the emoji if a person typed it in a text). */
const keyOf = (emoji) => { const b = bare(String(emoji || '').trim()); return FOR.get(b) || FOR.get([...b][0] || '') || ''; };
/** The drawing for a saved emoji or a key; a plain dot when nothing fits. */
const signSvg = (x, opt) => printSvg(Object.hasOwn(PRINT, x) ? x : Object.hasOwn(NAMES, x) ? NAMES[x] : keyOf(x) || 'dot', opt);
/* drawings end */
return {signSvg,printSvg,keyOf,has:k=>Object.hasOwn(PRINT,k),keys:()=>Object.keys(PRINT)};})();
function sgn(k,t,size){return SIGNS_.signSvg(k,{size:size||18,cls:'sg'})+(t?'<span>'+esc(t)+'</span>':'');}
