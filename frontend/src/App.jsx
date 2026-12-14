import { useLayoutEffect, useState, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import About from './pages/About.jsx';
import Home from './pages/Home.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import './App.css';

function App() {
  const [theme, setTheme] = useState(() =>
    window.localStorage.getItem('food-poll-theme') === 'light' ? 'light' : 'dark',
  );

  useLayoutEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('food-poll-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };


  // Randomized Title emoji
  useEffect(() => {
    const foodEmojis = [
      // Fruits
      "🍇", "🍈", "🍉", "🍊", "🍋", "🍋‍🟩", "🍌", "🍍",
      "🥭", "🍎", "🍏", "🍐", "🍑", "🍒", "🍓", "🫐",
      "🥝", "🍅", "🫒", "🥥",
    
      // Vegetables
      "🥑", "🍆", "🥔", "🥕", "🌽", "🌶️", "🫑", "🥒",
      "🥬", "🥦", "🧄", "🧅", "🥜", "🫘", "🌰", "🫚",
      "🫛", "🍄",
    
      // Prepared food & meals
      "🍞", "🥐", "🥖", "🫓", "🥨", "🥯", "🥞", "🧇",
      "🧀", "🍖", "🍗", "🥩", "🥓", "🍔", "🍟", "🍕",
      "🌭", "🥪", "🌮", "🌯", "🫔", "🥙", "🧆", "🥚",
      "🍳", "🥘", "🍲", "🫕", "🥣", "🥗", "🍿", "🧈",
      "🧂", "🥫", "🍱", "🍘", "🍙", "🍚", "🍛", "🍜",
      "🍝", "🍠", "🍢", "🍣", "🍤", "🍥", "🥮", "🍡",
      "🥟", "🥠", "🥡",
    
      // Desserts & sweets
      "🍦", "🍧", "🍨", "🍩", "🍪", "🎂", "🍰", "🧁",
      "🥧", "🍫", "🍬", "🍭", "🍮", "🍯", "🍼",
    
      // Drinks
      "🫖", "☕", "🍵", "🧃", "🥤", "🧋", "🍶", "🍺",
      "🍻", "🥂", "🍷", "🥃", "🍸", "🍹", "🧉", "🧊",
      "🥛", "🫗", "🧴",
    
      // Food-related extras
      "🍽️", "🍴", "🥄", "🔪", "🏺"
    ];
    const emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
    document.title = `${emoji} Food Poll or sth idk`;
  }, []);

  return (
    <BrowserRouter>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <Routes>
        <Route path="/" element={<Navigate to="/vote" replace />} />
        <Route path="/vote" element={<Home />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
