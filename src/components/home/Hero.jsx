import { MapPin, ArrowRight, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n';
export default function Hero({ onReport, problemCount = 0 }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <section className="hero-card">
      <div className="hero-copy">
        <span className="eyebrow"><MapPin size={16} aria-hidden="true" /> {t('Cameroun')}</span>
        <h1>Kamersolve,<br /><span>{t('des solutions près de vous.')}</span></h1>
        <p>{t('Signalez un problème de votre quartier, trouvez des idées concrètes et aidez la communauté camerounaise à avancer ensemble.')}</p>
        <div className="hero-actions">
          <button className="primary-btn" onClick={() => onReport ? onReport() : navigate('/proposer')}>
            <Plus size={19} aria-hidden="true" /> {t('Signaler un problème')}
          </button>
          <button className="secondary-btn" onClick={() => navigate('/problemes')}>
            {t('Explorer les problèmes')} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">
        <div className="hero-visual-ring" />
        <div className="idea-orb"><span>{t('une idée')}</span><strong>+</strong></div>
        <div className="solution-orb">✓</div>
        <div className="hero-stat"><span className="hero-stat-dot" /><strong>{problemCount}</strong><span>{t('problèmes signalés')}</span></div>
      </div>
    </section>
  );
}
