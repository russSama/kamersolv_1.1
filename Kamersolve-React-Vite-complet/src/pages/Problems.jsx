import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProblemSearch from '../components/problems/ProblemSearch';
import ProblemList from '../components/problems/ProblemList';
import { categories, cities } from '../data/defaultProblems';
import { useLanguage } from '../i18n';

export default function Problems({ problems, solutions, activity, user, onAuth, onReact, onComment, onLoadComments, onReport, onNotify }) {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('fr');
    const placeQuery = neighborhood.trim().toLocaleLowerCase('fr');
    return problems.filter(problem => {
      const searchable = `${problem.title} ${problem.description || ''} ${problem.category} ${problem.city || ''} ${problem.neighborhood || ''}`.toLocaleLowerCase('fr');
      const place = `${problem.city || ''} ${problem.neighborhood || ''}`.toLocaleLowerCase('fr');
      return searchable.includes(query) && (!city || problem.city === city) && (!category || problem.category === category) && (!placeQuery || place.includes(placeQuery));
    });
  }, [search, problems, city, category, neighborhood]);

  return (
    <section className="page">
      <div className="page-heading">
        <div><span className="section-kicker">{t('Communauté')}</span><h1>{t('Tous les problèmes')}</h1><p>{t('Recherchez une difficulté et découvrez les solutions proposées près de chez vous.')}</p></div>
        <button className="primary-btn" onClick={() => user ? navigate('/proposer') : onAuth()}>{t('+ Signaler')}</button>
      </div>
      <ProblemSearch value={search} onChange={setSearch} />
      <div className="local-filters listing-filters" aria-label={t('Filtres des problèmes')}>
        <label>{t('Ville')}
          <select value={city} onChange={event => setCity(event.target.value)}>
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
      </div>
      <ProblemList problems={filtered} solutions={solutions} activity={activity} onReact={onReact} onComment={onComment} onLoadComments={onLoadComments} onReport={onReport} onNotify={onNotify} />
    </section>
  );
}
