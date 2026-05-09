import { NavLink } from 'react-router-dom';
import { Home, Clock, PlusCircle, Wallet, Fuel } from 'lucide-react';

const NAV = [
  { to: '/',        Icon: Home,       label: 'Accueil' },
  { to: '/history', Icon: Clock,      label: 'Historique' },
  { to: '/add-ride', Icon: PlusCircle, label: 'Course', special: true },
  { to: '/wallet',  Icon: Wallet,     label: 'Wallet' },
  { to: '/fuel',    Icon: Fuel,       label: 'Essence' },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      {NAV.map(({ to, Icon, label, special }) => {
        if (special) {
          return (
            <NavLink key={to} to={to} style={{ display:'flex', flexDirection:'column', alignItems:'center', textDecoration:'none', zIndex: 10 }}>
              <div style={{
                width: 56, height: 56, marginTop: -26,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #00D4AA 0%, #008A6F 100%)',
                boxShadow: '0 8px 32px rgba(0,212,170,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '4px solid #04040C',
                transition: 'transform 0.18s ease',
              }}>
                <Icon size={26} color="#04040C" strokeWidth={2.5} />
              </div>
            </NavLink>
          );
        }
        return (
          <NavLink key={to} to={to} end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            {({ isActive }) => (
              <>
                <div className="nav-icon-wrap">
                  {isActive && <div style={{ position: 'absolute', top: -14, width: 24, height: 3, background: 'var(--green)', borderRadius: '0 0 4px 4px', boxShadow: '0 2px 8px rgba(0,212,170,0.5)' }} />}
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} color={isActive ? "var(--green)" : "var(--text-3)"} />
                </div>
                <span style={{ color: isActive ? 'var(--text-1)' : 'var(--text-3)' }}>{label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
