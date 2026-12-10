import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, HeartHandshake, MapPin, MessageCircle, Share2, ShieldAlert, ThumbsUp } from 'lucide-react';
import { shareProblem } from '../../utils/sharing';
import { useLanguage } from '../../i18n';

export default function ProblemCard({ problem, count, activity = {}, onReact, onComment, onLoadComments, onReport, onNotify }) {
  const { t } = useLanguage();
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState('');
  const comments = activity.comments || [];
  const [commentError, setCommentError] = useState('');
  const [commentSaving, setCommentSaving] = useState(false);

  const submitComment = async event => {
    event.preventDefault();
    if (!comment.trim() || commentSaving) return;
    setCommentSaving(true);
    setCommentError('');
    try {
      const saved = await onComment?.(problem.id, comment.trim());
      if (saved !== false) {
        setComment('');
        setCommentOpen(false);
      }
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : 'Le commentaire n’a pas pu être publié.');
    } finally {
      setCommentSaving(false);
    }
  };

  return (
    <article className="problem-card">
      <Link className="problem-card-main" to={`/problemes/${problem.id}`}>
        <div className="problem-card-tags">
          <span className="category-pill">{t(problem.category)}</span>
          {problem.demo && <span className="demo-badge">{t('Exemple')}</span>}
          {problem.resolved && <span className="resolved-badge">{t('Résolu ✅')}</span>}
        </div>
        <h3>{problem.title}</h3>
        <p>{problem.description || t('Un problème signalé par la communauté.')}</p>
        {problem.photo && <img className="problem-photo" src={problem.photo} alt={t('Photo du problème : {title}', { title: problem.title })} loading="lazy" decoding="async" />}
        <div className="problem-location"><MapPin size={15} aria-hidden="true" />{[problem.neighborhood, problem.city].filter(Boolean).join(', ') || t('Lieu non précisé')}</div>
        <div className="card-meta"><span>{problem.date}</span>        <span className="solution-count"><MessageCircle size={15} aria-hidden="true" />{count ?? problem.solutionCount ?? 0} {t((count ?? problem.solutionCount ?? 0) === 1 ? 'solution' : 'solutions')}</span></div>
      </Link>
      <div className="problem-actions" aria-label={t('Actions communautaires')}>
        <button type="button" className={activity.meTooActive ? 'card-action is-active' : 'card-action'} onClick={() => onReact?.(problem.id, 'meToo')} aria-pressed={Boolean(activity.meTooActive)}>
          <ThumbsUp size={16} aria-hidden="true" /> {t('Moi aussi')} <span>{activity.meToo || 0}</span>
        </button>
        <button type="button" className={activity.supportActive ? 'card-action is-active' : 'card-action'} onClick={() => onReact?.(problem.id, 'support')} aria-pressed={Boolean(activity.supportActive)}>
          <HeartHandshake size={16} aria-hidden="true" /> {t('Soutenir')} <span>{activity.support || 0}</span>
        </button>
        <button type="button" className="card-action" onClick={() => { const opening = !commentOpen; setCommentOpen(opening); if (opening) onLoadComments?.(problem.id); }} aria-expanded={commentOpen}>
          <MessageCircle size={16} aria-hidden="true" /> {t('Commenter')} <span>{activity.commentCount ?? comments.length}</span>
        </button>
        <button type="button" className="card-action card-share" onClick={() => shareProblem('whatsapp', problem)} aria-label={t('Partager « {title} » sur WhatsApp', { title: problem.title })}>
          <Share2 size={16} aria-hidden="true" /> {t('WhatsApp')}
        </button>
        <button type="button" className="report-action" onClick={() => onReport?.(problem.id)}>
          <ShieldAlert size={15} aria-hidden="true" /> {t('Signaler un abus')}
        </button>
      </div>
      {commentOpen && (
        <div className="card-comments">
          {comments.map((item, index) => <p key={`${item.date}-${index}`}><strong>{item.author} :</strong> {item.text}</p>)}
          {commentError && <div className="error-box" role="alert">{t(commentError)}</div>}
          <form onSubmit={submitComment}>
            <label className="visually-hidden" htmlFor={`comment-${problem.id}`}>{t('Votre commentaire')}</label>
            <input id={`comment-${problem.id}`} value={comment} onChange={event => setComment(event.target.value)} placeholder={t('Écrire un commentaire…')} maxLength={300} />
            <button type="submit" className="comment-submit" disabled={!comment.trim() || commentSaving}><Check size={16} aria-hidden="true" /> {t(commentSaving ? 'Envoi…' : 'Envoyer')}</button>
          </form>
        </div>
      )}
    </article>
  );
}
