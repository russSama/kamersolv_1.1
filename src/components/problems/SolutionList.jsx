import { BadgeCheck } from 'lucide-react';
import { useLanguage } from '../../i18n';

export default function SolutionList({ solutions = [] }) {
  const { t } = useLanguage();
  if (!solutions.length) return <p className="muted">{t('Aucune solution communautaire pour le moment.')}</p>;
  return (
    <div className="solutions-list">
      {solutions.map((solution, index) => (
        <article className="solution-item" key={`${solution.date}-${index}`}>
          <div className="solution-author">{solution.author}</div>
          {solution.verified && <span className="verified-label"><BadgeCheck size={15} aria-hidden="true" /> {t('Solution vérifiée')}</span>}
          {solution.demo && <span className="demo-badge">{t('Solution d’exemple')}</span>}
          <p>{solution.text}</p>
          <time>{solution.date}</time>
        </article>
      ))}
    </div>
  );
}
