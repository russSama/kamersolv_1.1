import { useState } from 'react';
import { categories, cities } from '../../data/defaultProblems';
import { useLanguage } from '../../i18n';

async function compressImage(file) {
  if (!file) return '';
  if (!file.type.startsWith('image/')) throw new Error('Choisissez un fichier image.');
  if (file.size > 8 * 1024 * 1024) throw new Error('La photo doit faire moins de 8 Mo.');
  const image = typeof createImageBitmap === 'function'
    ? await createImageBitmap(file)
    : await new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const fallbackImage = new Image();
      fallbackImage.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(fallbackImage);
      };
      fallbackImage.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Impossible de lire cette image."));
      };
      fallbackImage.src = objectUrl;
    });
  const imageWidth = image.width || image.naturalWidth;
  const imageHeight = image.height || image.naturalHeight;
  const scale = Math.min(1, 900 / Math.max(imageWidth, imageHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(imageWidth * scale));
  canvas.height = Math.max(1, Math.round(imageHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error("Impossible de préparer cette image sur cet appareil.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close?.();
  const compressedImage = await new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error("Impossible de compresser cette image."));
    }, 'image/jpeg', 0.68);
  });
  const fileName = `${file.name.replace(/\.[^.]+$/, '')}.jpg`;
  return new File([compressedImage], fileName, { type: 'image/jpeg' });
}

export default function ProblemForm({ onSubmit, onCancel }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({ title: '', category: 'Eau', city: '', neighborhood: '', description: '', solution: '' });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async event => {
    event.preventDefault();
    if (!form.title.trim() || !form.city) {
      setError('Ajoutez un titre et choisissez une ville pour publier.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const compressedPhoto = photo ? await compressImage(photo) : '';
      await onSubmit({ ...form, title: form.title.trim(), photo: compressedPhoto });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Le signalement n’a pas pu être enregistré. Réessayez.');
      setSaving(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form-panel modern-form" onSubmit={submit}>
      <div className="form-intro"><span className="section-kicker">{t('Contribution communautaire')}</span><h1>{t('Signaler un problème')}</h1><p>{t('Un titre, une catégorie et un lieu suffisent. Le formulaire prend moins de 30 secondes.')}</p></div>
      {error && <div className="error-box" role="alert">{t(error)}</div>}
      <div className="form-grid">
        <label>{t('Titre du problème')}
          <input name="title" value={form.title} onChange={update} placeholder={t('Ex. Coupures d’eau à Bonabéri')} maxLength={100} required />
        </label>
        <label>{t('Catégorie')}
          <select name="category" value={form.category} onChange={update}>
            {categories.map(category => <option key={category} value={category}>{t(category)}</option>)}
          </select>
        </label>
        <label>{t('Ville')}
          <select name="city" value={form.city} onChange={update} required>
            <option value="">{t('Choisir une ville')}</option>
            {cities.map(city => <option key={city} value={city}>{t(city)}</option>)}
          </select>
        </label>
        <label>{t('Quartier')} <span className="optional-label">{t('(facultatif)')}</span>
          <input name="neighborhood" value={form.neighborhood} onChange={update} placeholder={t('Ex. Akwa, Bastos…')} maxLength={80} />
        </label>
      </div>
      <label>{t('Description')} <span className="optional-label">{t('(facultatif)')}</span>
        <textarea name="description" rows="3" value={form.description} onChange={update} placeholder={t('Quelques précisions utiles…')} maxLength={800} />
      </label>
      <label>{t('Photo')} <span className="optional-label">{t('(facultatif, compressée avant enregistrement)')}</span>
        <input type="file" accept="image/*" onChange={event => setPhoto(event.target.files?.[0] || null)} />
      </label>
      {photo && <p className="photo-selection" aria-live="polite">{t('Photo sélectionnée :')} {photo.name}</p>}
      <details className="optional-solution"><summary>{t('J’ai déjà une piste ou une solution')}</summary>
        <label>{t('Solution proposée')} <span className="optional-label">{t('(facultatif)')}</span>
          <textarea name="solution" rows="3" value={form.solution} onChange={update} placeholder={t('Partagez une astuce utile…')} maxLength={800} />
        </label>
      </details>
      <div className="form-actions">
        <button type="submit" className="primary-btn" disabled={saving} aria-busy={saving}>{saving ? t('Publication…') : t('Publier le signalement')}</button>
        <button type="button" className="secondary-btn" onClick={onCancel} disabled={saving}>{t('Annuler')}</button>
      </div>
    </form>
  );
}
