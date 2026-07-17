import { Font } from '@react-pdf/renderer';
import InterRegular from './files/Inter-Regular.ttf';
import InterBold from './files/Inter-Bold.ttf';
import InterItalic from './files/Inter-Italic.ttf';
import InterBoldItalic from './files/Inter-BoldItalic.ttf';
import LatoRegular from './files/Lato-Regular.ttf';
import LatoBold from './files/Lato-Bold.ttf';
import LatoItalic from './files/Lato-Italic.ttf';
import LatoBoldItalic from './files/Lato-BoldItalic.ttf';
import RobotoRegular from './files/Roboto-Regular.ttf';
import RobotoBold from './files/Roboto-Bold.ttf';
import RobotoItalic from './files/Roboto-Italic.ttf';
import RobotoBoldItalic from './files/Roboto-BoldItalic.ttf';
import MerriweatherRegular from './files/Merriweather-Regular.ttf';
import MerriweatherBold from './files/Merriweather-Bold.ttf';
import MerriweatherItalic from './files/Merriweather-Italic.ttf';
import MerriweatherBoldItalic from './files/Merriweather-BoldItalic.ttf';
import EBGaramondRegular from './files/EBGaramond-Regular.ttf';
import EBGaramondBold from './files/EBGaramond-Bold.ttf';
import EBGaramondItalic from './files/EBGaramond-Italic.ttf';
import EBGaramondBoldItalic from './files/EBGaramond-BoldItalic.ttf';

export interface FontOption {
  id: string;
  label: string;
  /** Family name registered with react-pdf */
  family: string;
  category: 'sans' | 'serif';
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'inter', label: 'Inter', family: 'Inter', category: 'sans' },
  { id: 'lato', label: 'Lato', family: 'Lato', category: 'sans' },
  { id: 'roboto', label: 'Roboto', family: 'Roboto', category: 'sans' },
  { id: 'merriweather', label: 'Merriweather', family: 'Merriweather', category: 'serif' },
  { id: 'ebgaramond', label: 'EB Garamond', family: 'EB Garamond', category: 'serif' },
];

export function fontFamilyFor(id: string): string {
  return FONT_OPTIONS.find((f) => f.id === id)?.family ?? 'Inter';
}

let registered = false;

export function registerFonts(): void {
  if (registered) return;
  registered = true;
  const families: [string, string, string, string, string][] = [
    ['Inter', InterRegular, InterBold, InterItalic, InterBoldItalic],
    ['Lato', LatoRegular, LatoBold, LatoItalic, LatoBoldItalic],
    ['Roboto', RobotoRegular, RobotoBold, RobotoItalic, RobotoBoldItalic],
    ['Merriweather', MerriweatherRegular, MerriweatherBold, MerriweatherItalic, MerriweatherBoldItalic],
    ['EB Garamond', EBGaramondRegular, EBGaramondBold, EBGaramondItalic, EBGaramondBoldItalic],
  ];
  for (const [family, regular, bold, italic, boldItalic] of families) {
    Font.register({
      family,
      fonts: [
        { src: regular },
        { src: bold, fontWeight: 700 },
        { src: italic, fontStyle: 'italic' },
        { src: boldItalic, fontWeight: 700, fontStyle: 'italic' },
      ],
    });
  }
  // Resumes read better without auto-hyphenation breaking words
  Font.registerHyphenationCallback((word) => [word]);
}
