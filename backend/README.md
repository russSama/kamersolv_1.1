# Backend Laravel de Kamersolve

Cette API fournit les fonctions serveur de Kamersolve : comptes et jetons mobiles,
problèmes, photos, solutions, commentaires, réactions, résolutions et signalements.
Le front React peut utiliser cette API avec l'URL définie dans son fichier `.env`.

## Pré-requis

- PHP 8.3 ou plus récent avec les extensions PDO MySQL et Fileinfo activées.
- Composer.
- MySQL ou MariaDB.

## Installation locale (PowerShell)

Depuis le dossier du dépôt :

```powershell
Set-Location .\backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Créez d'abord une base vide nommée `kamersolve`, puis complétez les paramètres de
connexion dans `backend/.env` avant de lancer les migrations :

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=kamersolve
DB_USERNAME=votre_utilisateur
DB_PASSWORD=votre_mot_de_passe
```

Ne mettez jamais les vrais identifiants dans `.env.example` ni dans Git. Le fichier
`.env` local est ignoré par Git. `backend/config/database.php` lit ces variables
et n'a normalement pas besoin d'être modifié pour MySQL/MariaDB.

Puis créez les tables et le lien public pour les photos :

```powershell
php artisan migrate
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8002
```

Pour annuler la dernière migration : `php artisan migrate:rollback`. Évitez
`migrate:fresh` sur une base qui contient des données : cette commande supprime
les tables avant de les recréer.

## Tables générées

Les migrations Laravel standard créent `users` et `personal_access_tokens`.
`database/migrations/2026_12_10_070000_create_community_tables.php` crée :

- `problems` : auteur, titre, catégorie, ville, quartier, description, photo et résolution.
- `solutions` et `comments` : réponses rattachées à un problème et à leur auteur.
- `reactions` : réactions `me_too` / `support`, uniques par membre et problème.
- `abuse_reports` : signalements uniques par membre et problème.

Les colonnes utilisées comme clés/index texte sont limitées à une longueur adaptée
aux anciens moteurs MySQL dont la taille maximale d'index est de 1000 octets.

Une suppression d'utilisateur ou de problème supprime ses données liées grâce aux
clés étrangères. Les mots de passe sont hachés par Laravel ; les photos sont dans
`storage/app/public`, seule leur adresse relative est conservée dans la base.

## Routes API principales

Les routes sont dans `routes/api.php` et sont préfixées par `/api` :

| Méthode | Route | Accès | Rôle |
| --- | --- | --- | --- |
| POST | `/api/register` | Public | Créer un compte et recevoir un jeton |
| POST | `/api/login` | Public | Se connecter et recevoir un jeton |
| GET | `/api/problems` | Public | Lister, rechercher et filtrer les problèmes |
| GET | `/api/problems/{id}` | Public | Lire un problème et ses réponses |
| GET | `/api/me` | Jeton | Obtenir le membre connecté |
| POST | `/api/logout` | Jeton | Révoquer le jeton de cet appareil |
| POST | `/api/problems` | Jeton | Publier un problème |
| POST | `/api/problems/{id}/solutions` | Jeton | Ajouter une solution |
| POST | `/api/problems/{id}/comments` | Jeton | Ajouter un commentaire |
| PUT | `/api/problems/{id}/reactions` | Jeton | Activer/désactiver une réaction |
| PATCH | `/api/problems/{id}/resolve` | Jeton | Décrire la résolution |
| POST | `/api/problems/{id}/reports` | Jeton | Signaler un problème |

Après connexion, envoyez le jeton dans `Authorization: Bearer <jeton>`. Une photo
de problème doit être envoyée en multipart sous le champ `photo` (JPEG, PNG ou
WebP, 8 Mo maximum). Les champs texte correspondants sont définis et validés dans
les contrôleurs de `app/Http/Controllers/Api`.

## Fichiers à renseigner selon votre base

- `backend/.env` : **seul fichier où mettre le nom de la base, l'hôte,
  l'utilisateur et le mot de passe**.
- `backend/.env.example` : modèle sans secret, à laisser sans identifiants réels.
- `backend/config/database.php` : correspondance Laravel des variables d'environnement ;
  ne le changez que si vous utilisez un moteur différent.
- `backend/database/migrations/*.php` : structure des tables à créer dans votre base ;
  aucun identifiant de connexion ne doit être ajouté ici.

Si vous utilisez une base déjà créée, assurez-vous que son nom, son moteur et les
droits de l'utilisateur correspondent aux valeurs du fichier `.env`, puis lancez
`php artisan migrate`. Sauvegardez une base existante avant toute migration.

## Connexion au front mobile

Dans `Kamersolve-React-Vite-complet`, copiez `.env.example` en `.env` et définissez
`VITE_API_URL=http://localhost:8002/api`. Le front utilise alors les routes Laravel
pour l'inscription, la connexion, les problèmes, les réponses et les réactions.
Le jeton d'accès est conservé dans `sessionStorage` pour la session du navigateur ;
pour une application mobile native, remplacez ce stockage par le coffre sécurisé
fourni par la plateforme.

Pour ouvrir le front depuis un téléphone sur le même réseau Wi-Fi, remplacez
`localhost` par l'adresse IP locale de l'ordinateur dans `VITE_API_URL`, puis
ajoutez l'origine du front à `CORS_ALLOWED_ORIGINS` dans `backend/.env`, par exemple
`http://192.168.1.25:5173`. Redémarrez les deux serveurs après ces changements.
Ne mettez jamais les identifiants MySQL dans le front.

Les photos sont envoyées sous forme multipart et les champs sont validés par Laravel.
La liste récupère au plus 50 problèmes à la fois ; le filtrage de la page React
s'applique à ces résultats.

## Vérification

Depuis `backend` :

```powershell
php artisan test
php artisan route:list --path=api
```
