import { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId = 'navy-gold' | 'midnight' | 'forest' | 'steel' | 'burgundy';

export interface Theme {
  id: ThemeId;
  name: string;
  description: string;
  preview: { bg: string; primary: string; card: string };
}

export const THEMES: Theme[] = [
  {
    id: 'navy-gold',
    name: 'Navy & Gold',
    description: 'Classic dark navy with premium gold accents',
    preview: { bg: '#0a0f1e', primary: '#c9982a', card: '#111827' },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Pure black with electric cyan highlights',
    preview: { bg: '#050508', primary: '#06b6d4', card: '#0f0f14' },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep forest tones with emerald green accents',
    preview: { bg: '#070f0a', primary: '#10b981', card: '#0c1a10' },
  },
  {
    id: 'steel',
    name: 'Steel Blue',
    description: 'Slate and steel with indigo blue accents',
    preview: { bg: '#080c14', primary: '#6366f1', card: '#0d1220' },
  },
  {
    id: 'burgundy',
    name: 'Burgundy',
    description: 'Dark charcoal with deep crimson accents',
    preview: { bg: '#0c0909', primary: '#e11d48', card: '#140e0e' },
  },
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: 'navy-gold', setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const stored = localStorage.getItem('apex-theme') as ThemeId | null;
    return stored && THEMES.find(t => t.id === stored) ? stored : 'navy-gold';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('apex-theme', theme);
  }, [theme]);

  // Apply on first mount too
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, []);

  const setTheme = (t: ThemeId) => setThemeState(t);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
