import { useState } from 'react';
import { getActivity, getProblems, getSolutions, saveActivity, saveProblems, saveSolutions } from '../utils/storage';

export function useProblems() {
  const [problems, setProblems] = useState(getProblems);
  const [solutions, setSolutions] = useState(getSolutions);
  const [activity, setActivity] = useState(getActivity);

  const addProblem = data => {
    const problem = { id: Date.now(), ...data, author: data.author || 'Utilisateur', date: new Date().toLocaleDateString('fr-FR'), solutionCount: 0, resolved: false };
    const next = [...problems, problem];
    setProblems(next);
    saveProblems(next);
    return problem;
  };

  const markResolved = (problemId, result) => {
    const next = problems.map(problem => problem.id === problemId
      ? { ...problem, resolved: true, story: { ...(problem.story || {}), result: result.trim(), verified: false } }
      : problem);
    setProblems(next);
    saveProblems(next);
  };

  const addSolution = (problemId, solution) => {
    const next = { ...solutions, [problemId]: [...(solutions[problemId] || []), solution] };
    setSolutions(next);
    saveSolutions(next);
  };

  const toggleReaction = (problemId, reaction) => {
    const current = activity[problemId] || { meToo: 0, support: 0, comments: [], meTooActive: false, supportActive: false };
    const activeKey = `${reaction}Active`;
    const count = current[reaction] || 0;
    const next = {
      ...activity,
      [problemId]: { ...current, [activeKey]: !current[activeKey], [reaction]: Math.max(0, count + (current[activeKey] ? -1 : 1)) }
    };
    setActivity(next);
    saveActivity(next);
  };

  const addComment = (problemId, text, author = 'Membre de la communauté') => {
    const current = activity[problemId] || { meToo: 0, support: 0, comments: [] };
    const next = { ...activity, [problemId]: { ...current, comments: [...(current.comments || []), { author, text, date: new Date().toLocaleDateString('fr-FR') }] } };
    setActivity(next);
    saveActivity(next);
  };

  const reportAbuse = problemId => {
    const reports = JSON.parse(localStorage.getItem('problemReports') || '[]');
    localStorage.setItem('problemReports', JSON.stringify([...reports, { problemId, date: new Date().toISOString() }]));
  };

  return { problems, solutions, activity, addProblem, addSolution, markResolved, toggleReaction, addComment, reportAbuse };
}
