import { useState } from 'react';
import { getCurrentUser, getUsers, saveCurrentUser, saveUsers } from '../utils/storage';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState(getCurrentUser);
  const login = (email, password) => {
    const user = getUsers().find(u => u.email === email && u.password === password);
    if (!user) return { ok: false, message: 'Email ou mot de passe incorrect.' };
    setCurrentUser(user); saveCurrentUser(user); return { ok: true, user };
  };
  const signup = (name, email, password) => {
    const users = getUsers();
    if (users.some(u => u.email === email)) return { ok: false, message: 'Cet email est déjà utilisé.' };
    const user = { id: Date.now(), name, email, password, createdAt: new Date().toLocaleDateString('fr-FR') };
    saveUsers([...users, user]); saveCurrentUser(user); setCurrentUser(user); return { ok: true, user };
  };
  const logout = () => { saveCurrentUser(null); setCurrentUser(null); };
  return { currentUser, login, signup, logout };
}
