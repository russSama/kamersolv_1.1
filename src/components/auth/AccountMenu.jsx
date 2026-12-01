import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n';
export default function AccountMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  return (
    <div className="account-page">
      <div className="profile-card">
        <div className="avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</div>
        <div><span className="section-kicker">{t('Mon compte')}</span><h1>{user.name}</h1><p>{user.email}</p></div>
      </div>
      <div className="account-actions">
        <button className="primary-btn" onClick={() => navigate('/proposer')}>{t('Proposer un problème')}</button>
        <button className="secondary-btn" onClick={onLogout}>{t('Déconnexion')}</button>
      </div>
    </div>
  );
}
