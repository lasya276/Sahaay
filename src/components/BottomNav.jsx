import { NavLink } from 'react-router-dom';
import { useApp } from '../context/useApp.js';
import { HomeIcon, PillIcon, CalendarIcon, SettingsIcon } from './Icons.jsx';
import './BottomNav.css';

function BottomNav() {
  const { t } = useApp();

  const navItems = [
    { to: '/', label: t('navHome'), icon: HomeIcon, end: true },
    { to: '/medicines', label: t('navMedicines'), icon: PillIcon },
    { to: '/appointments', label: t('navAppointments'), icon: CalendarIcon },
    { to: '/settings', label: t('navSettings'), icon: SettingsIcon },
  ];

  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <ul className="bottom-nav__list">
        {navItems.map((item) => {
          const IconComp = item.icon;
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `bottom-nav__link${isActive ? ' bottom-nav__link--active' : ''}`
                }
              >
                <span className="bottom-nav__icon" aria-hidden="true">
                  <IconComp size={22} strokeWidth={2} />
                </span>
                <span className="bottom-nav__label">{item.label}</span>
                <span className="bottom-nav__indicator" aria-hidden="true" />
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default BottomNav;
