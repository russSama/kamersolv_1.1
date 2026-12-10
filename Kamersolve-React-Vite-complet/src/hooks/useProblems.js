import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString('fr-FR') : '';
}

function mapSolution(solution) {
  return {
    id: solution.id,
    author: solution.user?.name || 'Membre de la communauté',
    text: solution.content,
    date: formatDate(solution.created_at),
    verified: false,
  };
}

function mapComment(comment) {
  return {
    id: comment.id,
    author: comment.user?.name || 'Membre de la communauté',
    text: comment.content,
    date: formatDate(comment.created_at),
  };
}

function mapProblem(problem) {
  return {
    id: problem.id,
    title: problem.title,
    category: problem.category,
    city: problem.city,
    neighborhood: problem.neighborhood || '',
    description: problem.description || '',
    photo: problem.photo_url,
    solution: problem.initial_solution || '',
    author: problem.user?.name || 'Membre de la communauté',
    date: formatDate(problem.created_at),
    solutionCount: problem.solutions_count ?? 0,
    commentCount: problem.comments_count ?? 0,
    resolved: Boolean(problem.resolved_at),
    story: problem.resolution_result ? { result: problem.resolution_result, verified: false } : undefined,
  };
}

function mapActivity(problem, previous = {}) {
  return {
    ...previous,
    meToo: problem.me_too_count ?? previous.meToo ?? 0,
    support: problem.support_count ?? previous.support ?? 0,
    commentCount: problem.comments_count ?? previous.commentCount ?? 0,
    meTooActive: problem.me_too_active ?? false,
    supportActive: problem.support_active ?? false,
    comments: previous.comments || [],
  };
}

export function useProblems() {
  const [problems, setProblems] = useState([]);
  const [solutions, setSolutions] = useState({});
  const [activity, setActivity] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshProblems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiRequest('/problems?per_page=50');
      const nextProblems = response.data.map(mapProblem);
      setProblems(nextProblems);
      setActivity(current => Object.fromEntries(response.data.map(problem => [
        problem.id,
        mapActivity(problem, current[problem.id]),
      ])));
      setError('');
      return nextProblems;
    } catch (loadError) {
      setError(loadError.message || 'Impossible de charger les problèmes.');
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    refreshProblems().catch(loadError => {
      if (active) setError(loadError.message || 'Impossible de charger les problèmes.');
    });
    return () => { active = false; };
  }, [refreshProblems]);

  const loadProblem = useCallback(async problemId => {
    const response = await apiRequest(`/problems/${problemId}`);
    const source = response.data;
    const problem = mapProblem(source);
    setProblems(current => [
      problem,
      ...current.filter(item => String(item.id) !== String(problem.id)),
    ]);
    setSolutions(current => ({
      ...current,
      [problem.id]: (source.solutions || []).map(mapSolution),
    }));
    setActivity(current => ({
      ...current,
      [problem.id]: {
        ...mapActivity(source, current[problem.id]),
        comments: (source.comments || []).map(mapComment),
      },
    }));
    return problem;
  }, []);

  const addProblem = useCallback(async data => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('category', data.category);
    formData.append('city', data.city);
    if (data.neighborhood) formData.append('neighborhood', data.neighborhood);
    if (data.description) formData.append('description', data.description);
    if (data.solution) formData.append('initial_solution', data.solution);
    if (data.photo) formData.append('photo', data.photo);

    const response = await apiRequest('/problems', { method: 'POST', body: formData });
    const problem = mapProblem(response.data);
    setProblems(current => [problem, ...current.filter(item => item.id !== problem.id)]);
    setSolutions(current => ({ ...current, [problem.id]: [] }));
    setActivity(current => ({ ...current, [problem.id]: mapActivity(response.data) }));
    return problem;
  }, []);

  const markResolved = useCallback(async (problemId, result) => {
    const response = await apiRequest(`/problems/${problemId}/resolve`, {
      method: 'PATCH',
      body: { result: result.trim() },
    });
    const updated = mapProblem(response.data);
    setProblems(current => current.map(problem => (
      problem.id === updated.id
        ? { ...problem, ...updated, solutionCount: problem.solutionCount, commentCount: problem.commentCount }
        : problem
    )));
    return updated;
  }, []);

  const addSolution = useCallback(async (problemId, solution) => {
    const content = typeof solution === 'string' ? solution : solution.text;
    const response = await apiRequest(`/problems/${problemId}/solutions`, {
      method: 'POST',
      body: { content },
    });
    const created = mapSolution(response.data);
    setSolutions(current => ({
      ...current,
      [problemId]: [...(current[problemId] || []), created],
    }));
    setProblems(current => current.map(problem => (
      problem.id === Number(problemId)
        ? { ...problem, solutionCount: problem.solutionCount + 1 }
        : problem
    )));
    return created;
  }, []);

  const toggleReaction = useCallback(async (problemId, reaction) => {
    const activeKey = `${reaction}Active`;
    const apiType = reaction === 'meToo' ? 'me_too' : 'support';
    const active = !activity[problemId]?.[activeKey];
    const response = await apiRequest(`/problems/${problemId}/reactions`, {
      method: 'PUT',
      body: { type: apiType, active },
    });
    setActivity(current => ({
      ...current,
      [problemId]: {
        ...current[problemId],
        [reaction]: response.count,
        [activeKey]: response.active,
      },
    }));
    return response;
  }, [activity]);

  const addComment = useCallback(async (problemId, text) => {
    const response = await apiRequest(`/problems/${problemId}/comments`, {
      method: 'POST',
      body: { content: text },
    });
    const created = mapComment(response.data);
    setActivity(current => ({
      ...current,
      [problemId]: {
        ...current[problemId],
        comments: [...(current[problemId]?.comments || []), created],
        commentCount: (current[problemId]?.commentCount || 0) + 1,
      },
    }));
    return created;
  }, []);

  const reportAbuse = useCallback(problemId => (
    apiRequest(`/problems/${problemId}/reports`, { method: 'POST' })
  ), []);

  return {
    problems,
    solutions,
    activity,
    loading,
    error,
    refreshProblems,
    loadProblem,
    addProblem,
    addSolution,
    markResolved,
    toggleReaction,
    addComment,
    reportAbuse,
  };
}
