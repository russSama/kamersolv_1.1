import { useState } from 'react';
import { useLanguage } from '../../i18n';

export default function SolutionForm({ onSubmit }) {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (!text.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      const saved = await onSubmit(text.trim());
      if (saved !== false) setText('');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'La solution n’a pas pu être enregistrée.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="solution-form" onSubmit={submit}>
      <h3>{t('Ajouter une solution')}</h3>
      {error && <div className="error-box" role="alert">{t(error)}</div>}
      <label className="visually-hidden" htmlFor="solution-text">{t('Votre astuce ou solution...')}</label>
      <textarea id="solution-text" value={text} onChange={event => setText(event.target.value)} rows="4" placeholder={t('Votre astuce ou solution...')} required />
      <button className="primary-btn" type="submit" disabled={!text.trim() || saving} aria-busy={saving}>{saving ? t('Envoi…') : t('Envoyer la solution')}</button>
    </form>
  );
}
