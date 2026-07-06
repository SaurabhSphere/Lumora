import React, { createContext, useEffect, useState } from "react";
import { ThemeName, THEMES } from "../themes";
import { Store } from "@tauri-apps/plugin-store";

interface ThemeContextType {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

let store: Store | null = null;

// Initialize the store asynchronously
const initStore = async () => {
  try {
    store = await Store.load("settings.json");
  } catch (err) {
    console.warn("Failed to initialize Tauri Store, falling back to localStorage", err);
  }
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeName>("classic");

  // Load theme on startup
  useEffect(() => {
    const loadTheme = async () => {
      await initStore();
      let savedTheme: string | null = null;
      if (store) {
        try {
          const val = await store.get<{ value: string }>("theme");
          savedTheme = val ? val.value : null;
        } catch (e) {
          console.error("Error reading from store", e);
        }
      }
      if (!savedTheme) {
        savedTheme = localStorage.getItem("theme");
      }

      if (savedTheme && Object.keys(THEMES).includes(savedTheme)) {
        setThemeState(savedTheme as ThemeName);
      }
    };
    loadTheme();
  }, []);

  // Update classes and persist when theme changes
  useEffect(() => {
    // Remove existing themes classes
    const root = document.documentElement;
    Object.values(THEMES).forEach((t) => {
      root.classList.remove(t.className);
    });
    // Add current theme class
    const currentThemeClass = THEMES[theme].className;
    root.classList.add(currentThemeClass);

    // Save to store / localStorage
    const saveTheme = async () => {
      localStorage.setItem("theme", theme);
      if (store) {
        try {
          await store.set("theme", { value: theme });
          await store.save();
        } catch (e) {
          console.error("Error saving theme to store", e);
        }
      }
    };
    saveTheme();
  }, [theme]);

  const setTheme = (newTheme: ThemeName) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
