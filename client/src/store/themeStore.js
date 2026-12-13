import { create } from 'zustand';

function getSystemTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

function applyThemeToDOM(theme) {
  if (typeof document === 'undefined') return 'dark';
  const root = document.documentElement;
  const resolved = theme === 'system' ? getSystemTheme() : theme;

  if (resolved === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  }

  return resolved;
}

const getStoredTheme = () => {
  try {
    const saved = localStorage.getItem('campusai_theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch (e) {}
  return 'system';
};

export const useThemeStore = create((set, get) => {
  const initialTheme = getStoredTheme();
  const initialResolved = applyThemeToDOM(initialTheme);

  // Listen to OS system theme changes
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const currentTheme = get().theme;
      if (currentTheme === 'system') {
        const resolved = applyThemeToDOM('system');
        set({ resolvedTheme: resolved });
      }
    };
    try {
      mediaQuery.addEventListener('change', handleChange);
    } catch (e) {
      mediaQuery.addListener(handleChange);
    }
  }

  return {
    theme: initialTheme,
    resolvedTheme: initialResolved,
    setTheme: (newTheme) => {
      if (newTheme !== 'light' && newTheme !== 'dark' && newTheme !== 'system') return;
      try {
        localStorage.setItem('campusai_theme', newTheme);
      } catch (e) {}
      const resolved = applyThemeToDOM(newTheme);
      set({ theme: newTheme, resolvedTheme: resolved });
    },
    toggleTheme: () => {
      const current = get().theme;
      const next = current === 'dark' ? 'light' : current === 'light' ? 'system' : 'dark';
      get().setTheme(next);
    }
  };
});
