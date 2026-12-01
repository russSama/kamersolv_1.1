import { defaultProblems, defaultSolutions } from '../data/defaultProblems';

const read = (key, fallback) => {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export function getProblems() {
  const existing = read('problems', []);
  if (existing.length) {
    const enriched = existing.map(problem => {
      const sample = defaultProblems.find(item => item.id === problem.id);
      return sample ? { ...sample, ...problem, city: problem.city || sample.city, neighborhood: problem.neighborhood || sample.neighborhood, resolved: problem.resolved ?? sample.resolved, demo: problem.demo ?? sample.demo, story: sample.demo ? sample.story : problem.story || sample.story } : problem;
    });
    if (JSON.stringify(enriched) !== JSON.stringify(existing)) write('problems', enriched);
    return enriched;
  }
  write('problems', defaultProblems);
  const existingSolutions = read('solutions', null);
  if (!existingSolutions) write('solutions', defaultSolutions);
  return defaultProblems;
}
export const saveProblems = problems => write('problems', problems);
export const getUsers = () => read('users', []);
export const saveUsers = users => write('users', users);
export const getCurrentUser = () => read('currentUser', null);
export const saveCurrentUser = user => user ? write('currentUser', user) : localStorage.removeItem('currentUser');
export const getSolutions = () => read('solutions', {});
export const saveSolutions = solutions => write('solutions', solutions);
export const getActivity = () => read('problemActivity', {});
export const saveActivity = activity => write('problemActivity', activity);
