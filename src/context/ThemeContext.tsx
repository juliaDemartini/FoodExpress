import React, { createContext, useState, useContext } from 'react';

interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  fontSizeModifier: number; // Ex: 0 para padrão, 2 para maior, 4 para muito maior
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  colors: {
    background: string;
    card: string;
    text: string;
    subText: string;
    border: string;
    primary: string;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSizeModifier, setFontSizeModifier] = useState(0);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const increaseFontSize = () => {
    if (fontSizeModifier < 6) setFontSizeModifier(prev => prev + 2);
  };

  const decreaseFontSize = () => {
    if (fontSizeModifier > -2) setFontSizeModifier(prev => prev - 2);
  };

  // Paleta de cores dinâmica baseada no Modo Ativo
  const colors = {
    background: isDarkMode ? '#121212' : '#FAFAFA',
    card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
    text: isDarkMode ? '#FFFFFF' : '#333333',
    subText: isDarkMode ? '#A0A0A0' : '#666666',
    border: isDarkMode ? '#333333' : '#EEEEEE',
    primary: '#E11', // Cor vermelha marca do FoodExpress permanece
  };

  return (
    <ThemeContext.Provider value={{
      isDarkMode, toggleTheme, fontSizeModifier, increaseFontSize, decreaseFontSize, colors
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme deve ser usado dentro de um ThemeProvider');
  return context;
}