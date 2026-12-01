import ProblemCard from '../home/ProblemCard';
import { useLanguage } from '../../i18n';

export default function ProblemList({ problems, solutions, activity, onReact, onComment, onReport, onNotify }) {
  const { t } = useLanguage();
  if (!problems.length) return <div className="empty-state">{t('Aucun problème trouvé.')}</div>;
  return (
    <div className="problem-list">
      {problems.map(problem => (
        <ProblemCard key={problem.id} problem={problem} count={(solutions[problem.id] || []).length} activity={activity?.[problem.id]} onReact={onReact} onComment={onComment} onReport={onReport} onNotify={onNotify} />
      ))}
    </div>
  );
}
