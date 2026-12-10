import { useEffect, useRef, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import AuthModal from './components/auth/AuthModal';
import Chatbot from './components/chatbot/Chatbot';
import Home from './pages/Home';
import Problems from './pages/Problems';
import ProblemDetails from './pages/ProblemDetails';
import AddProblem from './pages/AddProblem';
import Account from './pages/Account';
import { useAuth } from './hooks/useAuth';
import { useProblems } from './hooks/useProblems';
import { useLanguage } from './i18n';

function Protected({ user, authLoading, onAuth, children }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      onAuth();
      navigate('/', { replace: true });
    }
  }, [authLoading, user, onAuth, navigate]);

  if (authLoading) return <p className="muted" role="status">Vérification de la session…</p>;
  if (!user) {
    return null;
  }
  return children;
}

export default function App() {
  const { t } = useLanguage();
  const { currentUser, loading: authLoading, login, signup, logout } = useAuth();
  const {
    problems,
    solutions,
    activity,
    loading: problemsLoading,
    error: problemsError,
    refreshProblems,
    loadProblem,
    addProblem,
    addSolution,
    markResolved,
    toggleReaction,
    addComment,
    reportAbuse,
  } = useProblems();
  const [authOpen, setAuthOpen] = useState(false);
  const [message, setMessage] = useState('');
  const previousUserId = useRef(undefined);

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (authLoading) return;
    const userId = currentUser?.id ?? null;
    if (previousUserId.current === undefined) {
      previousUserId.current = userId;
      return;
    }
    if (previousUserId.current === userId) return;
    previousUserId.current = userId;
    refreshProblems().catch(error => {
      setMessage(error instanceof Error ? error.message : 'Impossible de recharger les problèmes.');
    });
  }, [authLoading, currentUser?.id, refreshProblems]);

  const showError = error => {
    setMessage(error instanceof Error ? error.message : 'La requête a échoué. Réessayez.');
  };

  const onComment = async (problemId, text) => {
    if (!currentUser) {
      setAuthOpen(true);
      return false;
    }
    try {
      await addComment(problemId, text);
      setMessage('Votre commentaire a été publié.');
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const onReport = async problemId => {
    if (!currentUser) {
      setAuthOpen(true);
      return false;
    }
    try {
      const result = await reportAbuse(problemId);
      setMessage(result.already_reported ? 'Vous avez déjà signalé ce problème.' : 'Merci. Votre signalement a été enregistré.');
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const onAddSolution = async (problemId, solution) => {
    try {
      await addSolution(problemId, solution);
      setMessage('Votre solution a été publiée. Merci pour votre aide !');
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const onReact = async (problemId, reaction) => {
    if (!currentUser) {
      setAuthOpen(true);
      return false;
    }
    try {
      const result = await toggleReaction(problemId, reaction);
      if (reaction === 'support') {
        setMessage(result.active ? 'Votre soutien a été enregistré.' : 'Votre soutien a été retiré.');
      }
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const onMarkResolved = async (problemId, result) => {
    try {
      await markResolved(problemId, result);
      setMessage('Le problème est marqué comme résolu. Merci de partager le résultat !');
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const onLoadProblem = async problemId => {
    try {
      return await loadProblem(problemId);
    } catch (error) {
      showError(error);
      return null;
    }
  };

  const onLogout = async () => {
    const result = await logout();
    if (!result.ok) showError(new Error(result.message));
  };

  return (
    <div className="app">
      <Header user={currentUser} onAuth={() => setAuthOpen(true)} />
      <main className="main">
        {problemsLoading && <p className="muted" role="status">{t('Chargement des problèmes…')}</p>}
        {problemsError && <div className="error-box" role="alert">{t(problemsError)} <button type="button" onClick={() => refreshProblems().catch(showError)}>{t('Réessayer')}</button></div>}
        <Routes>
          <Route path="/" element={<Home problems={problems} solutions={solutions} activity={activity} onReact={onReact} onComment={onComment} onLoadComments={onLoadProblem} onReport={onReport} onNotify={setMessage} user={currentUser} onAuth={() => setAuthOpen(true)} />} />
          <Route path="/problemes" element={<Problems problems={problems} solutions={solutions} activity={activity} user={currentUser} onAuth={() => setAuthOpen(true)} onReact={onReact} onComment={onComment} onLoadComments={onLoadProblem} onReport={onReport} onNotify={setMessage} />} />
          <Route path="/problemes/:id" element={<ProblemDetails problems={problems} solutions={solutions} activity={activity} user={currentUser} onAuth={() => setAuthOpen(true)} onLoadProblem={onLoadProblem} onAddSolution={onAddSolution} onMarkResolved={onMarkResolved} onReact={onReact} onComment={onComment} onReport={onReport} onNotify={setMessage} />} />
          <Route path="/proposer" element={<Protected user={currentUser} authLoading={authLoading} onAuth={() => setAuthOpen(true)}><AddProblem user={currentUser} onAdd={addProblem} /></Protected>} />
          <Route path="/compte" element={<Protected user={currentUser} authLoading={authLoading} onAuth={() => setAuthOpen(true)}><Account user={currentUser} onLogout={onLogout} /></Protected>} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
      {message && <div className="app-toast" role="status" aria-live="polite" aria-atomic="true">{t(message)}</div>}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onLogin={login} onSignup={signup} />
    </div>
  );
}
