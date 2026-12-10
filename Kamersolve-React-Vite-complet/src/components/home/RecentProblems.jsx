import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { categories, cities } from '../../data/defaultProblems';
import ProblemCard from './ProblemCard';
import { useLanguage } from '../../i18n';

export default function RecentProblems({ problems, solutions, activity, onReact, onComment, onLoadComments, onReport, onNotify }) {
  const { t } = useLanguage();
  const [city, setCity] = useState(() => localStorage.getItem('kamersolve-city') || '');
  const [category, setCategory] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [nearbyFirst, setNearbyFirst] = useState(true);

  const visibleProblems = useMemo(() => {
    const query = neighborhood.trim().toLocaleLowerCase('fr');
    const filtered = problems.filter(problem => {
      const matchesCity = !nearbyFirst || !city || problem.city === city;
      const matchesCategory = !category || problem.category === category;
      const place = `${problem.neighborhood || ''} ${problem.city || ''}`.toLocaleLowerCase('fr');
      return matchesCity && matchesCategory && (!query || place.includes(query));
    });
    return filtered;
  }, [problems, city, category, neighborhood, nearbyFirst]);

  const updateCity = event => {
    const value = event.target.value;
    setCity(value);
    if (value) localStorage.setItem('kamersolve-city', value);
    else localStorage.removeItem('kamersolve-city');
  };

  return (
    <section className="section" aria-labelledby="nearby-title">
      <div className="section-heading">
        <div><span className="section-kicker"><MapPin size={14} aria-hidden="true" /> {t('Le fil local')}</span><h2 id="nearby-title">{t('Près de chez moi')}</h2></div>
        <Link className="text-link" to="/problemes">{t('Tous les problèmes →')}</Link>
      </div>
      <div className="local-filters" aria-label={t('Filtres des problèmes')}>
        <label>{t('Ville')}
          <select value={city} onChange={updateCity}>
            <option value="">{t('Toutes les villes')}</option>
            {cities.map(item => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </label>
        <label>{t('Catégorie')}
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="">{t('Toutes les catégories')}</option>
            {categories.map(item => <option key={item} value={item}>{t(item)}</option>)}
          </select>
        </label>
        <label>{t('Quartier')}
          <input value={neighborhood} onChange={event => setNeighborhood(event.target.value)} placeholder={t('Ex. Akwa, Bastos…')} />
        </label>
        <button type="button" className={nearbyFirst ? 'nearby-toggle is-active' : 'nearby-toggle'} aria-pressed={nearbyFirst} onClick={() => setNearbyFirst(value => !value)}>
          <MapPin size={16} aria-hidden="true" /> {nearbyFirst ? t('Près de chez moi') : t('Toutes les villes')}
        </button>
      </div>
      {nearbyFirst && !city && <p className="filter-hint">{t('Choisissez une ville pour afficher les problèmes autour de vous.')}</p>}
      {visibleProblems.length ? (
        <div className="problem-grid">
          {visibleProblems.slice(0, 6).map(problem => (
            <ProblemCard key={problem.id} problem={problem} count={solutions[problem.id]?.length ?? problem.solutionCount} activity={activity[problem.id]} onReact={onReact} onComment={onComment} onLoadComments={onLoadComments} onReport={onReport} onNotify={onNotify} />
          ))}
        </div>
      ) : <div className="empty-state">{t('Aucun problème ne correspond à ces filtres. Essayez une autre ville ou catégorie.')}</div>}
    </section>
  );
}
