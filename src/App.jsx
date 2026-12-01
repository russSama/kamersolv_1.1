import { useEffect, useState } from 'react';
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

function Protected({ user, onAuth, children }) {
  const navigate = useNavigate();
  if (!user) {
    onAuth();
    navigate('/');
    return null;
  }
  return children;
}

export default function App() {
  const { t } = useLanguage();
  const { currentUser, login, signup, logout } = useAuth();
  const { problems, solutions, activity, addProblem, addSolution, markResolved, toggleReaction, addComment, reportAbuse } = useProblems();
  const [authOpen, setAuthOpen] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 4500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const onComment = (problemId, text) => addComment(problemId, text, currentUser?.name);
  const onReport = problemId => {
    reportAbuse(problemId);
    setMessage('Merci. Le signalement a été enregistré sur cet appareil.');
  };
  const onAddSolution = (problemId, solution) => {
    addSolution(problemId, solution);
    setMessage('Votre solution a été enregistrée sur cet appareil. Merci pour votre aide !');
  };

  return (
    <div className="app">
      <Header user={currentUser} onAuth={() => setAuthOpen(true)} />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home problems={problems} solutions={solutions} activity={activity} onReact={toggleReaction} onComment={onComment} onReport={onReport} onNotify={setMessage} user={currentUser} onAuth={() => setAuthOpen(true)} />} />
          <Route path="/problemes" element={<Problems problems={problems} solutions={solutions} activity={activity} user={currentUser} onAuth={() => setAuthOpen(true)} onReact={toggleReaction} onComment={onComment} onReport={onReport} onNotify={setMessage} />} />
          <Route path="/problemes/:id" element={<ProblemDetails problems={problems} solutions={solutions} activity={activity} user={currentUser} onAuth={() => setAuthOpen(true)} onAddSolution={onAddSolution} onMarkResolved={(id, result) => { markResolved(id, result); setMessage('Le problème est marqué comme résolu. Merci de partager le résultat !'); }} onReact={toggleReaction} onComment={onComment} onReport={onReport} onNotify={setMessage} />} />
          <Route path="/proposer" element={<Protected user={currentUser} onAuth={() => setAuthOpen(true)}><AddProblem user={currentUser} onAdd={addProblem} /></Protected>} />
          <Route path="/compte" element={<Protected user={currentUser} onAuth={() => setAuthOpen(true)}><Account user={currentUser} onLogout={logout} /></Protected>} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
      {message && <div className="app-toast" role="status" aria-live="polite" aria-atomic="true">{t(message)}</div>}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onLogin={login} onSignup={signup} />
    </div>
  );
}
