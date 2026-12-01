import { Link } from 'react-router-dom';
import { Share2, MessageCircle, MapPin, Mail, Phone } from 'lucide-react';
import { useLanguage } from '../../i18n';
export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-about">
          <Link className="footer-brand" to="/" aria-label={t('Kamersolve, accueil')}>
            <svg className="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
              <rect x="1" y="1" width="38" height="38" rx="13" />
              <path d="M12 10v20m15-19L13 21l15 9" />
              <circle cx="29" cy="11" r="3" />
            </svg>
            <span className="brand-wordmark"><span>Kamer</span><strong>Solve</strong></span>
          </Link>
          <p className="footer-text">{t("Vos solutions locales. Une communauté camerounaise d'entraide, de partage et de débrouille positive.")}</p>
          <div className="socials">
            <a href="#" aria-label="Facebook"><Share2 size={18} aria-hidden="true" /></a>
            <a href="#" aria-label="WhatsApp"><MessageCircle size={18} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="footer-links">
          <h2>{t('Explorer')}</h2>
          <Link to="/">{t('Accueil')}</Link>
          <Link to="/problemes">{t('Problèmes')}</Link>
          <Link to="/proposer">{t('Proposer')}</Link>
        </div>
        <div className="footer-contact">
          <h2>{t('Contact')}</h2>
          <p><Mail size={17} aria-hidden="true" /> contact@kamersolve.cm</p>
          <p><Phone size={17} aria-hidden="true" /> +237 600 000 000</p>
          <p><MapPin size={17} aria-hidden="true" /> {t('Douala, Cameroun')}</p>
        </div>
      </div>
      <div className="footer-bottom">2025 Kamersolve — {t('Tous droits réservés | Initiative citoyenne ouverte à tous')}</div>
    </footer>
  );
}
