import { useEffect, type ReactNode } from 'react';
import { FluentProvider } from '@fluentui/react-components';
import { idlLightTheme, idlDarkTheme } from './theme';
import { useThemeStore } from '../store/themeStore';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme = useThemeStore((s) => s.theme);

  // Sync data-theme attribute on <html> so global.css dark-mode rules apply
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <FluentProvider theme={theme === 'dark' ? idlDarkTheme : idlLightTheme}>
      {children}
    </FluentProvider>
  );
}
