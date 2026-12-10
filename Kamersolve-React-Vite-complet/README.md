# Kamersolve — React + Vite

Migration du projet HTML/CSS/JavaScript original vers React + Vite.

## Installation

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

## Production

```bash
npm run build
npm run preview
```

Le dossier publié par Netlify est `dist` et la commande de build est `npm run build`.

## Connexion au backend

Le front utilise le backend Laravel dans `..\backend`. Configurez `VITE_API_URL`
dans `.env` (par défaut `http://localhost:8000/api`), démarrez Laravel avec
`php artisan serve` depuis le dossier `backend`, puis démarrez Vite avec `npm run dev`.
Les comptes, problèmes, solutions, commentaires et réactions passent par l'API.
Les jetons de connexion sont conservés dans `sessionStorage`.

Pour tester depuis un téléphone sur le même réseau, utilisez l'adresse IP locale
de l'ordinateur dans `VITE_API_URL` et autorisez l'origine du front dans
`CORS_ALLOWED_ORIGINS` du `.env` Laravel. Ne placez jamais d'identifiants de base de
données dans le front-end.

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
