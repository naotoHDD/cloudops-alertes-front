# CloudOps Manager

CloudOps regroupe un inventaire et un suivi des incidents. Le frontend Next.js envoie des requêtes HTTP à NestJS. Les services NestJS utilisent Prisma pour lire et écrire dans PostgreSQL.

## Reprendre le projet existant sur ton PC

1. Arrête les terminaux de développement avant de remplacer le code.
2. Depuis la branche `main` du dépôt, récupère les sources avec `git pull --ff-only origin main`.
3. Garde ton fichier `cloudops-backend/.env` et ta base PostgreSQL. Cette version utilise le schéma déjà en place.
4. Ouvre deux terminaux PowerShell à la racine.

**Terminal du backend**

```powershell
cd cloudops-backend
npm run start:dev
```

**Terminal du frontend**

```powershell
npm run dev
```

Ouvre http://localhost:3000 avec ton compte actuel. Swagger se trouve sur http://localhost:3001/api. Les dépendances sont celles du projet existant.

## Installation dans un nouveau dossier

Installe les dépendances avec `npm ci` dans chaque dossier contenant un `package.json`. Pour utiliser ta base locale, copie ton fichier `.env` dans le nouveau dossier backend. Pour une base vide uniquement, configure `DATABASE_URL`, `JWT_SECRET` et `PORT=3001`, puis exécute depuis `cloudops-backend` :

```powershell
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run build
node dist/scripts/create-test-admin.js
```

Le script affiche le mot de passe initial à la création du compte. Un compte déjà présent conserve son mot de passe.

## Comprendre le code à partir d’un exemple

Quand tu ajoutes une équipe, le formulaire de `src/components/Ressources.tsx` envoie un nom à `POST /teams`. Le contrôleur vérifie le rôle, le DTO valide le nom, puis le service crée la ligne avec Prisma. La réponse revient au formulaire, qui recharge la liste. Retrouve les quatre fichiers dans `cloudops-backend/src/teams` : module, contrôleur, DTO et service.

| Écran | Opérations |
| --- | --- |
| Vue d’ensemble | Lire les compteurs et les cinq dernières mesures |
| Équipes, projets, environnements | Créer, modifier, supprimer et relier les ressources |
| Serveurs | Renseigner le projet, la capacité, l’IP, le statut et les seuils CPU/RAM |
| Applications | Choisir la version, le statut, un serveur et un environnement du même projet |
| Métriques | Saisir une mesure CPU/RAM et la disponibilité d’un serveur |
| Alertes et incidents | Simuler une mesure, filtrer les alertes, prendre en charge, résoudre et lire l’historique |
| Utilisateurs | Créer un compte, choisir son rôle et consulter la liste |
| Membres des projets | Affecter un utilisateur à un projet ou retirer son affectation |

Le rôle VIEWER consulte l’inventaire et les incidents. DEVOPS peut aussi modifier l’infrastructure et traiter les alertes. ADMIN peut en plus supprimer des ressources et gérer les comptes et affectations. Les affectations documentent les participants aux projets. Les autorisations de cette version sont définies par rôle.

## Parcours à essayer lors de la prochaine séance

Crée une équipe, puis un projet. Dans ce projet, crée un environnement et un serveur. Associe une application aux deux. Dans **Alertes et incidents**, sélectionne le serveur et simule un CPU élevé. Avec le seuil initial de 85 %, la mesure simulée de 95 % déclenche une alerte. Prends-la en charge, résous-la, puis ouvre son historique.

Les mesures proviennent des formulaires et des simulations. La version fonctionne localement avec PostgreSQL.
