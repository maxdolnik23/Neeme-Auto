import { Inter, Montserrat } from 'next/font/google';

// Two fonts only (Neeme, 2026-12-10): Montserrat for the all-caps headings, Inter for everything else.
// Both carry Cyrillic and a real italic, so Russian pages and the italic accents use the same two fonts.
// Only Latin is preloaded: preloading all 12 files (Latin, Latin Extended, Cyrillic × normal/italic) pushed the
// cars page LCP to 4.1 s on mobile. Cyrillic and Latin Extended (š, ž) still load on demand via unicode-range.
const display = Montserrat({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', display: 'swap' });
const sans = Inter({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-sans', display: 'swap' });
export const fonts = `${display.variable} ${sans.variable}`;
