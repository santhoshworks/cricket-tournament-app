import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { OrganizationBranding } from '@cricket/shared-types';
import { Theme, ThemeContextValue } from './types';
import { defaultTheme } from './defaultTheme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialBranding?: OrganizationBranding | null;
}

export function ThemeProvider({ children, initialBranding = null }: ThemeProviderProps) {
  const [branding, setBranding] = useState<OrganizationBranding | null>(initialBranding);

  const theme = useMemo<Theme>(() => {
    if (!branding) {
      return defaultTheme;
    }

    // Create white-labeled theme from organization branding
    return {
      ...defaultTheme,
      colors: {
        ...defaultTheme.colors,
        primary: branding.primaryColor,
        secondary: branding.secondaryColor,
        accent: branding.accentColor || defaultTheme.colors.accent,
      },
      typography: {
        ...defaultTheme.typography,
        fontFamily: branding.fontFamily || defaultTheme.typography.fontFamily,
      },
    };
  }, [branding]);

  const updateBranding = (newBranding: OrganizationBranding) => {
    setBranding(newBranding);
  };

  const value: ThemeContextValue = {
    theme,
    branding,
    updateBranding,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
