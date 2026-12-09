# PokéVault

PokéVault est un jeu de collection Pokémon jouable dans le navigateur : ouvrez des boosters, révélez des cartes holographiques, complétez votre collection et remplissez un Pokédex de 493 Pokémon. Interface française, design sombre premium et expérience pensée mobile d'abord.

Aucun achat réel : toute l'économie repose sur les PokéCoins gagnés en jouant.

## Fonctionnalités

- **Ouverture de boosters scénarisée** : arrivée du pack, flottement 3D, déchirure, flash, révélation carte par carte, effets de rareté, résumé et mode rapide.
- **7 séries, 547 cartes** réparties sur 8 raretés (Commune → Secrète) et 5 variantes (Standard, Brillante, Holo, Alternative, Spéciale).
- **Tirages côté serveur** : poids par rareté, slot « hit » garanti en dernière carte, protection contre la malchance configurable (8 boosters → 20 maximum) et probabilités affichées en toute transparence.
- **Persistance atomique et idempotente** : chaque ouverture est transactionnelle et rejouable sans double débit.
- **Collection complète** : recherche, filtres (type, génération, rareté, série, variante, nouvelles, doublons, manquantes), tri, fiche carte holographique, définition d'une carte signature.
- **Pokédex** : silhouettes des Pokémon non découverts, chaînes d'évolution, progression par génération, fiches détaillées.
- **Progression** : missions quotidiennes, objectifs de collection, succès, niveaux/XP, récompenses quotidiennes avec série, historique des récompenses.
- **Boutique** : cadres d'avatar et titres cosmétiques, achat unique puis équipement libre.
- **Confort** : responsive sans débordement horizontal, réduction des animations, sons d'ouverture optionnels, états de chargement/vide/erreur soignés.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS 4, Framer Motion, Lucide
- `node:sqlite` (module natif Node.js) — aucune base externe à installer
- Zod pour la validation des requêtes

## Démarrage

Prérequis : **Node.js 24** (minimum 22.13 pour `node:sqlite`), npm.

```bash
npm install
npm run seed     # crée data/pokevault.db et insère séries, cartes, missions, compte démo
npm run dev      # http://localhost:3000
```

Pour lancer la version de production en local :

```bash
npm run build
npm run seed
npm run start    # http://localhost:3000
```

Comptes fournis par le seed :

- **Dresseur** / **pokevault** — compte de démonstration classique.
- **root** / **root** — compte administrateur (niveau 100, PokéCoins illimités affichés ∞). Créé uniquement lors d'un seed local : en production, définir `PV_ADMIN_PASSWORD` (voir « Déploiement »).

Le bouton « Découvrir avec le compte démo » de la page de connexion ouvre le compte Dresseur.

### Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production + vérification TypeScript |
| `npm run start` | Serveur de production |
| `npm run typecheck` | Vérification TypeScript seule |
| `npm run seed` | Seed idempotent (préserve les collections existantes) |
| `npm run reset:db` | Supprime la base puis la recrée intégralement |
| `node scripts/make-icons.mjs` | Régénère les icônes PNG (PWA, favicon, Apple) |

La base est stockée dans `data/pokevault.db`. Le chemin peut être surchargé avec la variable d'environnement `POKEVAULT_DB`.

## Économie et tirages

- 800 PokéCoins offerts à l'inscription, 1 200 pour le compte démo.
- Un booster coûte 100 à 160 PokéCoins selon la série.
- Récompense quotidienne : 100 PokéCoins + bonus de série (plafonnée à 325).
- Chaque ouverture rapporte de l'XP ; les nouvelles cartes et missions en rapportent davantage.
- Les cosmétiques sont définitifs et ne donnent aucun avantage de jeu.

Le détail des probabilités est accessible depuis chaque booster via « Chances d'obtention ». Les poids et la configuration de la protection contre la malchance sont stockés en base (`game_config`) et peuvent être ajustés sans redéploiement.

## Données

- `data/pokedex.json` : instantané hors-ligne des 493 Pokémon des générations I à IV (noms FR/EN, types, artwork, descriptions, évolutions, statistiques).
- Les artworks officiels sont chargés à distance ; un visuel de secours est affiché en cas d'échec.
- Aucun appel à PokéAPI n'est effectué au rendu : l'expérience reste rapide et fonctionne avec les données locales.

## Structure

```
src/
  app/                 pages (App Router) et routes API
  components/          UI, cartes, boosters, ouverture, collection, Pokédex, boutique
  lib/
    game/              tirages, économie, missions, statistiques
    auth.ts            sessions, mots de passe (scrypt)
    db.ts              accès SQLite
    queries.ts         lectures pour les pages
data/
  schema.sql           schéma de la base
  pokedex.json         données Pokémon hors-ligne
scripts/
  seed.mjs             contenu du jeu et compte démo
```

## Notes techniques

- Les routes qui touchent SQLite déclarent `runtime = "nodejs"`.
- Les cookies de session sont `httpOnly`, `sameSite=lax`, valables 30 jours.
- Les ouvertures utilisent un identifiant de requête fourni par le client : un rejeu renvoie le résultat initial au lieu de débiter à nouveau.
- Les missions quotidiennes non réclamées expirent à minuit et sont purgées automatiquement.

## Déploiement public (Railway + Docker)

PokéVault utilise SQLite sur fichier : il lui faut un serveur avec un **disque persistant** et **une seule instance**. C'est pourquoi le déploiement est prévu pour [Railway](https://railway.com) avec l'image Docker du dépôt (Netlify, Vercel et les plateformes sans disque persistant ne conviennent pas).

### 1. Pousser le code sur GitHub

```bash
git add .
git commit -m "PokéVault : version publique"
git push -u origin main
```

### 2. Créer le service Railway

1. Sur Railway : **New Project → Deploy from GitHub repo**, choisir le dépôt.
2. Railway détecte `railway.json` et construit le `Dockerfile`.
3. Dans l'onglet **Variables**, ajouter :

| Variable | Valeur | Rôle |
| --- | --- | --- |
| `POKEVAULT_DB` | `/data/pokevault.db` | Base SQLite sur le volume (déjà la valeur par défaut de l'image) |
| `PV_PUBLIC` | `1` | Mode public : ne crée pas le compte `root/root` (aussi appliqué automatiquement quand `NODE_ENV=production`, comme dans l'image Docker) |
| `PV_ADMIN_PASSWORD` | *mot de passe fort* | Crée `root` avec ce mot de passe (facultatif) |

> Sans `PV_ADMIN_PASSWORD` en mode public, **aucun compte administrateur** n'est créé. Ne jamais déployer avec `root/root`.

4. Dans **Settings → Volumes**, ajouter un volume monté sur **`/data`**. Sans lui, la base est perdue à chaque redéploiement.
5. Dans **Settings → Networking**, cliquer sur **Generate Domain** pour obtenir une URL HTTPS publique (si un port cible est demandé, indiquer **3000**). Le cookie de session étant `secure` en production, HTTPS est obligatoire (fourni par Railway).

Le seed est rejoué à chaque démarrage (`node scripts/seed.mjs`), de façon idempotente : il ne réinitialise jamais les collections existantes.

### 3. Vérifier

- `https://<domaine>/api/health` doit répondre `200` avec `{"ok":true}`.
- Ouvrir le site, créer un compte et ouvrir un booster.
- Sur Android, le navigateur propose « Installer l'application » grâce au manifeste PWA et au service worker (`public/sw.js`). Sur iOS : Partager → « Sur l'écran d'accueil ».

### Sauvegardes et limites

- **Instance unique obligatoire** : SQLite ne supporte pas plusieurs conteneurs écrivant le même fichier. Ne pas augmenter le nombre de réplicas.
- Sauvegarder régulièrement le volume (fichiers `pokevault.db`, `pokevault.db-wal`, `pokevault.db-shm`) ou télécharger une copie via `railway ssh` :

  ```bash
  railway ssh --service pokevault "cp /data/pokevault.db /data/backup-$(date +%F).db"
  ```

- Les artworks sont chargés depuis `raw.githubusercontent.com` : aucune image à héberger.
- Coût indicatif : offre Railway minimale avec volume, quelques dollars par mois selon l'usage.

## Licence

Projet de démonstration. Pokémon et les artworks associés appartiennent à Nintendo, Game Freak et The Pokémon Company. Aucune affiliation.
