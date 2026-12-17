import { useState } from 'react';

export type PaletteName = 'river' | 'heritage';
export type ColorScheme = 'light' | 'dark';

function readPalette(): PaletteName {
  if (typeof document === 'undefined') return 'river';
  return document.documentElement.getAttribute('data-palette') === 'heritage'
    ? 'heritage'
    : 'river';
}

function readScheme(): ColorScheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
}

export function useAppearance() {
  const [palette, setPalette] = useState<PaletteName>(readPalette);
  const [scheme, setScheme] = useState<ColorScheme>(readScheme);

  const togglePalette = () => {
    const next: PaletteName = palette === 'river' ? 'heritage' : 'river';
    if (next === 'heritage') {
      document.documentElement.setAttribute('data-palette', 'heritage');
    } else {
      document.documentElement.removeAttribute('data-palette');
    }
    localStorage.setItem('obando-palette', next);
    setPalette(next);
  };

  const toggleScheme = () => {
    const next: ColorScheme = scheme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    document.documentElement.style.colorScheme = next;
    localStorage.setItem('obando-theme', next);
    setScheme(next);
  };

  return { palette, scheme, togglePalette, toggleScheme };
}
