import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';

export default function AuthModal({ open, onClose, onLogin, onSignup }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector('input')?.focus();
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = [...dialogRef.current.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'
      )];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async event => {
    event.preventDefault();
    setError('');
    if (submitting) return;
    if (!form.email || !form.password || (mode === 'signup' && !form.name)) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    setSubmitting(true);
    try {
      const result = mode === 'login'
        ? await onLogin(form.email, form.password)
        : await onSignup(form.name, form.email, form.password);
      if (!result.ok) setError(result.message);
      else onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'La connexion a échoué.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <div ref={dialogRef} className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label={t('Fermer')} disabled={submitting}>×</button>
        <div className="auth-head">
          <span className="eyebrow">Kamersolve</span>
          <h2 id="auth-title">{t(mode === 'login' ? 'Bienvenue 👋' : 'Rejoignez la communauté')}</h2>
          <p>{t(mode === 'login' ? 'Connectez-vous pour participer.' : 'Créez votre compte gratuit.')}</p>
        </div>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>{t('Nom complet')}
              <input
                autoComplete="name"
                value={form.name}
                onChange={event => setForm({ ...form, name: event.target.value })}
                placeholder={t('Votre nom')}
                required
              />
            </label>
          )}
          <label>{t('Email')}
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
              placeholder={t('vous@email.com')}
              required
            />
          </label>
          <label>{t('Mot de passe')}
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
              placeholder="••••••••"
              required
            />
          </label>
          {error && <div className="error-box" role="alert">{t(error)}</div>}
          <button className="primary-btn full" type="submit" disabled={submitting} aria-busy={submitting}>
            {t(submitting ? 'Connexion…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte')}
          </button>
        </form>
        <button className="switch-auth" type="button" disabled={submitting} onClick={() => {
          setError('');
          setMode(mode === 'login' ? 'signup' : 'login');
        }}>
          {t(mode === 'login' ? "Pas encore de compte ? S'inscrire" : 'Déjà un compte ? Se connecter')}
        </button>
      </div>
    </div>
  );
}
