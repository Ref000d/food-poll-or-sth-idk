import { NavLink } from 'react-router-dom';
import { RiMoonLine, RiSunLine } from '@remixicon/react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import './header.css';

const tabs = [
  { label: 'Vote', to: '/vote' },
  { label: 'Leaderboard', to: '/leaderboard' },
  { label: 'About', to: '/about' },
];

function Header({ theme, onToggleTheme }) {
  return (
    <header className="site-header">
      <nav className="site-header__tabs" aria-label="Main navigation">
        {tabs.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              cn(
                buttonVariants({
                  variant: isActive ? 'default' : 'ghost',
                  size: 'sm',
                }),
                'site-header__tab',
                !isActive && 'hover:scale-[1.05]',
              )
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="site-header__theme-toggle"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        aria-pressed={theme === 'dark'}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        {theme === 'dark' ? <RiSunLine aria-hidden="true" /> : <RiMoonLine aria-hidden="true" />}
      </Button>
    </header>
  );
}

export default Header;