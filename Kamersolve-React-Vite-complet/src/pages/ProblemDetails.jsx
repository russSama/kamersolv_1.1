import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Check, CheckCircle2, HeartHandshake, MapPin, MessageCircle, Send, Share2, ShieldAlert, ThumbsUp } from 'lucide-react';
import SolutionList from '../components/problems/SolutionList';
import SolutionForm from '../components/forms/SolutionForm';
import { shareProblem } from '../utils/sharing';
import { useLanguage } from '../i18n';

export default function ProblemDetails({ problems, solutions, activity, user, onAuth, onLoadProblem, onAddSolution, onMarkResolved, onReact, onComment, onReport, onNotify }) {
  const { language, t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [resolveOpen, setResolveOpen] = useState(false);
  const [result, setResult] = useState('');
  const [detailLoading, setDetailLoading] = useState(true);
  const problem = problems.find(item => String(item.id) === id);

  useEffect(() => {
    let active = true;
    setDetailLoading(true);
    onLoadProblem(id)
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  if (!problem) {
    if (detailLoading) return <p className="muted" role="status">{t('Chargement du problème…')}</p>;
    return (
      <div className="empty-state">
        <h2>{t('Problème introuvable')}</h2>
        <button className="primary-btn" onClick={() => navigate('/problemes')}>{t('Retour')}</button>
      </div>
    );
  }

  const problemSolutions = solutions[problem.id] || [];
  const problemActivity = activity?.[problem.id] || {};
  const comments = problemActivity.comments || [];
  const submitComment = async event => {
    event.preventDefault();
    if (!commentText.trim()) return;
    const saved = await onComment(problem.id, commentText.trim());
    if (saved !== false) {
      setCommentText('');
      setCommentOpen(false);
    }
  };
  const submitResolution = async event => {
    event.preventDefault();
    if (!result.trim()) return;
    const saved = await onMarkResolved(problem.id, result);
    if (saved !== false) {
      setResult('');
      setResolveOpen(false);
    }
  };

  return (
    <section className="page detail-page">
      <button className="back-btn" onClick={() => navigate('/problemes')}>
        <ArrowLeft size={18} aria-hidden="true" /> {t('Retour aux problèmes')}
      </button>
      <article className="detail-card">
        <header className="detail-heading">
          <span className="category-pill">{t(problem.category)}</span>
          {problem.resolved && <span className="resolved-badge">{t('Résolu ✅')}</span>}
          <h1>{problem.title}</h1>
          <div className="detail-meta">{t('Proposé par')} <strong>{problem.author}</strong><span aria-hidden="true">·</span>{problem.date}{(problem.city || problem.neighborhood) && <span className="detail-place"><MapPin size={14} aria-hidden="true" />{[problem.neighborhood, problem.city].filter(Boolean).join(', ')}</span>}</div>
        </header>
        <div className="detail-actions" aria-label={t('Actions communautaires')}>
          <button type="button" className={problemActivity.meTooActive ? 'card-action is-active' : 'card-action'} onClick={() => onReact(problem.id, 'meToo')} aria-pressed={Boolean(problemActivity.meTooActive)}><ThumbsUp size={17} aria-hidden="true" /> {t('Moi aussi')} <span>{problemActivity.meToo || 0}</span></button>
          <button type="button" className={problemActivity.supportActive ? 'card-action is-active' : 'card-action'} onClick={() => onReact(problem.id, 'support')} aria-pressed={Boolean(problemActivity.supportActive)}><HeartHandshake size={17} aria-hidden="true" /> {t('Soutenir')} <span>{problemActivity.support || 0}</span></button>
          <button type="button" className="card-action" onClick={() => { const opening = !commentOpen; setCommentOpen(opening); if (opening) onLoadProblem(problem.id); }} aria-expanded={commentOpen}><MessageCircle size={17} aria-hidden="true" /> {t('Commenter')} <span>{problemActivity.commentCount ?? comments.length}</span></button>
          <button type="button" className="report-action" onClick={() => onReport(problem.id)}><ShieldAlert size={16} aria-hidden="true" /> {t('Signaler un abus')}</button>
        </div>
        {commentOpen && <div className="card-comments">
          {comments.map((comment, index) => <p key={`${comment.date}-${index}`}><strong>{comment.author} :</strong> {comment.text}</p>)}
          <form onSubmit={submitComment}><label className="visually-hidden" htmlFor="detail-comment">{t('Votre commentaire')}</label><input id="detail-comment" value={commentText} onChange={event => setCommentText(event.target.value)} maxLength={300} placeholder={t('Écrire un commentaire…')} /><button type="submit" className="comment-submit" disabled={!commentText.trim()}><Check size={16} aria-hidden="true" /> {t('Envoyer')}</button></form>
        </div>}
        <section className="detail-description">
          <span className="section-kicker">{t('À comprendre')}</span>
          <h2>{t('Le problème')}</h2>
          <p>{problem.description}</p>
        </section>
        {problem.photo && <img className="detail-photo" src={problem.photo} alt={t('Photo du problème : {title}', { title: problem.title })} loading="lazy" decoding="async" />}
        {problem.solution && <section className="initial-solution">
          <span className="solution-check" aria-hidden="true">✓</span>
          <div><span className="section-kicker">{t('Première piste')}</span><h2>{t('Solution proposée')}</h2><p>{problem.solution}</p>{problem.story?.verified && <span className="verified-label"><BadgeCheck size={15} aria-hidden="true" /> {t('Résultat vérifié')}</span>}</div>
        </section>}
        {!problem.resolved && (user ? (
          <div className="resolve-panel">
            {!resolveOpen ? <button className="secondary-btn" type="button" onClick={() => setResolveOpen(true)}><CheckCircle2 size={17} aria-hidden="true" /> {t('Ce problème est résolu')}</button> : (
              <form onSubmit={submitResolution}><label htmlFor="resolution-result">{t('Quel résultat a été obtenu ?')}</label><textarea id="resolution-result" rows="3" maxLength={500} required value={result} onChange={event => setResult(event.target.value)} placeholder={t('Décrivez le résultat constaté…')} /><div className="form-actions"><button className="primary-btn" type="submit">{t('Confirmer la résolution')}</button><button className="secondary-btn" type="button" onClick={() => setResolveOpen(false)}>{t('Annuler')}</button></div></form>
            )}
          </div>
        ) : <button className="resolve-link" type="button" onClick={onAuth}>{t('Vous avez résolu ce problème ? Connectez-vous pour le signaler.')}</button>)}
        <div className="share-panel">
          <div className="share-heading"><div><span className="section-kicker">{t('Faire circuler')}</span><h2>{t('Partager ce problème')}</h2></div></div>
          <div className="share-actions">
            <button onClick={() => shareProblem('facebook', problem)} className="share fb"><Share2 size={18} aria-hidden="true" /> {t('Facebook')}</button>
            <button onClick={() => shareProblem('twitter', problem)} className="share tw"><Send size={18} aria-hidden="true" /> {t('Twitter')}</button>
            <button onClick={() => shareProblem('whatsapp', problem)} className="share wa"><MessageCircle size={18} aria-hidden="true" /> {t('WhatsApp')}</button>
          </div>
        </div>
        <section className="solutions-section">
          <div className="solutions-heading">
            <div><span className="section-kicker">{t('Entraide')}</span><h2>{t('Solutions de la communauté')}</h2></div>
            <span className="solution-count big" aria-label={`${problemSolutions.length} ${t('solutions')}`}>
              {problemSolutions.length}
            </span>
          </div>
          <SolutionList solutions={problemSolutions} />
          {user ? (
            <SolutionForm onSubmit={text => onAddSolution(problem.id, {
              author: user.name,
              text,
              date: new Date().toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB'),
              verified: false
            })} />
          ) : (
            <div className="login-note">
              <p>{t('Connectez-vous pour proposer une solution.')}</p>
              <button className="primary-btn" onClick={onAuth}>{t('Se connecter')}</button>
            </div>
          )}
        </section>
      </article>
    </section>
  );
}
