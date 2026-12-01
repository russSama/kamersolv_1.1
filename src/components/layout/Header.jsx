import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, UserRound, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../i18n';

export default function Header({ user, onAuth }) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const go = path => {
    setOpen(false);
    navigate(path);
  };

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)} aria-label={t('Kamersolve, accueil')}>
          <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
            <rect x="1" y="1" width="38" height="38" rx="13" />
            <path d="M12 10v20m15-19L13 21l15 9" />
            <circle cx="29" cy="11" r="3" />
          </svg>
          <span className="brand-wordmark"><span>Kamer</span><strong>Solve</strong></span>
        </Link>
        <nav className={open ? 'nav nav-open' : 'nav'} id="primary-navigation" aria-label={t('Navigation principale')}>
          <Link to="/" className="nav-link" onClick={() => setOpen(false)}>{t('Accueil')}</Link>
          <Link to="/problemes" className="nav-link" onClick={() => setOpen(false)}>{t('Problèmes')}</Link>
          <button className="nav-link nav-action" onClick={() => { setOpen(false); user ? go('/proposer') : onAuth(); }}>
            <Plus size={18} aria-hidden="true" /> {t('Proposer')}
          </button>
          <button className="account-link" onClick={() => { setOpen(false); user ? go('/compte') : onAuth(); }}>
            <UserRound size={18} aria-hidden="true" />{user ? user.name : t('Mon compte')}
          </button>
        </nav>
        <div className="language-switch" role="group" aria-label={t('Choisir la langue')}>
          <button type="button" lang="fr" aria-label={t('Français')} aria-pressed={language === 'fr'} onClick={() => setLanguage('fr')}>FR</button>
          <button type="button" lang="en" aria-label={t('English')} aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
        </div>
        <button
          className="menu-button"
          onClick={() => setOpen(value => !value)}
          aria-label={open ? t('Fermer le menu') : t('Ouvrir le menu')}
          aria-expanded={open}
          aria-controls="primary-navigation"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
