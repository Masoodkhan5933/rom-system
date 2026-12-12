'use client';

import { createContext, useContext } from 'react';

const ThemeContext = createContext({ theme: 'light' as const });

export function useTheme() {
  return useContext(ThemeContext);
}

/** Light theme only. Avoids next-themes injecting a script tag into the React tree. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value={{ theme: 'light' }}>{children}</ThemeContext.Provider>;
}
