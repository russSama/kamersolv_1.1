import { useState } from 'react';
import { useLanguage } from '../../i18n';

export default function SolutionForm({ onSubmit }) {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const submit = event => {
    event.preventDefault();
    if (text.trim()) {
      onSubmit(text.trim());
      setText('');
    }
  };

  return (
    <form className="solution-form" onSubmit={submit}>
      <h3>{t('Ajouter une solution')}</h3>
      <label className="visually-hidden" htmlFor="solution-text">{t('Votre astuce ou solution...')}</label>
      <textarea id="solution-text" value={text} onChange={event => setText(event.target.value)} rows="4" placeholder={t('Votre astuce ou solution...')} required />
      <button className="primary-btn" type="submit" disabled={!text.trim()}>{t('Envoyer la solution')}</button>
    </form>
  );
}
