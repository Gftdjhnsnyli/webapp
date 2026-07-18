import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './AppRouter';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('newsreader.theme') || 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('newsreader.theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  return React.createElement(BrowserRouter, null, React.createElement(AppRouter, { theme, onToggleTheme: toggleTheme }));
}
