import { NavLink } from 'react-router-dom';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import './header.css';

const tabs = [
  { label: 'Vote', to: '/vote' },
  { label: 'Leaderboard', to: '/leaderboard' },
  { label: 'About', to: '/about' },
];

function Header() {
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
    </header>
  );
}

export default Header;