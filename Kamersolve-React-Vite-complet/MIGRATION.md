# Migration Kamersolve → React + Vite

## Ce qui a été migré

- Accueil et hero
- Liste des problèmes et problèmes récents
- Recherche titre / description / catégorie
- Détail d'un problème
- Solutions communautaires
- Ajout de problème
- Ajout de solution
- Inscription / connexion / déconnexion
- Compte utilisateur
- Partage Facebook / Twitter / WhatsApp
- Menu mobile
- Footer
- Assistant Kamersolve
- Intégration avec l'API Laravel et authentification par jeton

## Choix de design

Le logo `logo2.png` fourni dans le projet est conservé. Le reste de l'interface a été modernisé : cartes plus lisibles, hiérarchie typographique, boutons plus clairs, navigation mobile, espaces et couleurs cohérents avec le logo.

## Points de sécurité/architecture conservés mais à traiter plus tard

1. Le jeton d'API est conservé dans `sessionStorage` côté navigateur ; pour une application mobile native, utilisez le stockage sécurisé de la plateforme.
2. Les données existantes dans l'ancien `localStorage` ne sont pas importées automatiquement dans la base Laravel.
3. Les liens sociaux et données de contact restent ceux du projet fourni ; aucune donnée externe n'a été inventée pour les remplacer.

## Ancien code

Le dossier `legacy/` contient une copie des fichiers source originaux pour comparaison.
