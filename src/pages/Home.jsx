import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FileWarning, Lightbulb, Plus } from 'lucide-react';
import Hero from '../components/home/Hero';
import RecentProblems from '../components/home/RecentProblems';
import { useLanguage } from '../i18n';

export default function Home({ problems, solutions, activity, onReact, onComment, onReport, onNotify, user, onAuth }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const solutionCount = Object.values(solutions).reduce((total, items) => total + items.length, 0);
  const resolvedProblems = problems.filter(problem => problem.resolved);
  const contributorCounts = Object.values(solutions).flat().reduce((counts, solution) => {
    counts[solution.author] = (counts[solution.author] || 0) + 1;
    return counts;
  }, {});
  const helpfulContributors = Object.entries(contributorCounts).filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const reportProblem = () => user ? navigate('/proposer') : onAuth?.();

  return (
    <>
      <Hero onReport={reportProblem} problemCount={problems.length} />
      <section className="section stats-section" aria-label={t('Kamersolve en chiffres')}>
        <div className="impact-stats">
          <div className="impact-stat"><FileWarning size={21} aria-hidden="true" /><strong>{problems.length}</strong><span>{t('problèmes signalés')}</span></div>
          <div className="impact-stat"><CheckCircle2 size={21} aria-hidden="true" /><strong>{resolvedProblems.length}</strong><span>{t('problèmes résolus')}</span></div>
          <div className="impact-stat"><Lightbulb size={21} aria-hidden="true" /><strong>{solutionCount}</strong><span>{t('solutions proposées')}</span></div>
        </div>
        <p className="demo-notice">{t('Les données marquées « Exemple » servent à la démonstration. Vos signalements et réactions sont enregistrés uniquement sur cet appareil.')}</p>
      </section>
      <RecentProblems problems={problems} solutions={solutions} activity={activity} onReact={onReact} onComment={onComment} onReport={onReport} onNotify={onNotify} />
      {helpfulContributors.length > 0 && <section className="section contributors-section" aria-labelledby="contributors-title">
        <div className="section-heading"><div><span className="section-kicker">{t('Merci à la communauté')}</span><h2 id="contributors-title">{t('Contributeurs utiles')}</h2></div></div>
        <div className="contributor-list">{helpfulContributors.map(([name, count]) => <div className="contributor-badge" key={name}><CheckCircle2 size={18} aria-hidden="true" /><strong>{name}</strong><span>{t('Membre utile · {count} solutions', { count })}</span></div>)}</div>
      </section>}
      <section className="section stories-section" aria-labelledby="stories-title">
        <div className="section-heading"><div><span className="section-kicker">{t('Des avancées concrètes')}</span><h2 id="stories-title">{t('Histoires de réussite')}</h2></div></div>
        {resolvedProblems.length ? (
          <div className="stories-grid">
            {resolvedProblems.map(problem => (
              <article className="success-story" key={problem.id}>
                <span className="resolved-badge">{t('Résolu ✅')}</span>
                {problem.demo && <span className="demo-badge">{t('Exemple')}</span>}
                <h3>{problem.title}</h3>
                <p><strong>{t('Solution :')}</strong> {problem.solution || t('Une solution partagée par la communauté.')}</p>
                <p><strong>{t('Résultat :')}</strong> {problem.story?.result || t('Le problème a été marqué comme résolu par la communauté.')}</p>
                {problem.story?.verified && <span className="verified-label"><CheckCircle2 size={15} aria-hidden="true" /> {t('Résultat vérifié')}</span>}
              </article>
            ))}
          </div>
        ) : <p className="empty-state">{t('Les premières histoires de réussite apparaîtront ici quand un problème sera résolu.')}</p>}
      </section>
      <section className="community-strip"><div><span className="section-kicker">{t('Pourquoi Kamersolve ?')}</span><h2>{t('Une idée locale, une solution partagée.')}</h2><p>{t("Chaque problème peut devenir une occasion d'aider quelqu'un d'autre.")}</p></div></section>
      <button type="button" className="mobile-report-button" onClick={reportProblem}><Plus size={19} aria-hidden="true" /> {t('Signaler un problème')}</button>
    </>
  );
}
