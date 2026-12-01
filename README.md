# Kamersolve — React + Vite

Migration du projet HTML/CSS/JavaScript original vers React + Vite.

## Installation

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
npm run preview
```

Le dossier publié par Netlify est `dist` et la commande de build est `npm run build`.

## Données

La version conserve volontairement le stockage local existant : `problems`, `users`, `currentUser` et `solutions` dans `localStorage`.

> Pour une vraie plateforme communautaire multi-utilisateurs, un backend/API et une base de données devront remplacer progressivement ce stockage local.

## Logo

Le logo original fourni avec le projet est conservé dans `src/assets/images/logo2.png`.

## Structure

- `src/components` : composants UI réutilisables
- `src/pages` : pages/routes
- `src/hooks` : logique React réutilisable
- `src/data` : données initiales et connaissance du chatbot
- `src/utils` : stockage et partage
- `src/assets` : images
- `legacy` : sauvegarde des fichiers HTML/CSS/JS d'origine
