import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';

const sans = Geist({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-mono', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin', 'latin-ext'], weight: '400', style: 'italic', variable: '--f-serif', display: 'swap' });

export const fonts = `${sans.variable} ${mono.variable} ${serif.variable}`;
