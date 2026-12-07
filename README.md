# ECAM CI/CD Demo — Next.js + PostgreSQL + Drizzle ORM + Docker

Application de démonstration complète pour le cours **CI/CD avec GitHub Actions & Docker** (*Network and Web Technologies*, ECAM).

## Stack technique
- **Frontend & API** : Next.js 15 (App Router, `output: "standalone"`, TypeScript)
- **Base de données** : PostgreSQL 16 (`postgres:16-alpine`) + **Drizzle ORM** (migrations SQL automatiques au démarrage)
- **Conteneurisation** : `Dockerfile` multi-stage non-root + `docker-compose.yml` (dev) & `docker-compose.prod.yml` (VM)
- **CI/CD** : GitHub Actions + GitHub Container Registry (`ghcr.io`) + déploiement SSH

---

## 1. Lancer l'application localement avec Docker Compose

```bash
docker compose up --build
```

Ouvrez ensuite :
- Application : `http://localhost:3000`
- Healthcheck : `http://localhost:3000/api/health`

Pour arrêter tout en conservant les données PostgreSQL (volume `pgdata`) :

```bash
docker compose down
```

---

## 2. Générer une nouvelle migration Drizzle

Après avoir modifié `src/db/schema.ts` :

```bash
npm run db:generate
```

Les fichiers SQL générés dans `drizzle/` doivent être **commités dans Git**. Au démarrage du conteneur Docker, `docker-entrypoint.sh` exécute `node scripts/migrate.mjs` avant de démarrer Next.js (`server.js`).

---

## 3. Progression CI/CD en 2 phases

### Phase 1 — CI (Build & Push sur GHCR) + Pull manuel sur la VM
1. Poussez ce dépôt sur GitHub : `.github/workflows/01-ci-build.yml` vérifie le lint/typage, construit l'image Docker multi-stage et la publie sur `ghcr.io/<owner>/<repo>` avec les tags `latest` et `sha-<7chars>`.
2. Sur la VM, suivez `deploy/VM_SETUP.md` (étapes 1 à 3) puis exécutez `./deploy/deploy-manual.sh`.

### Phase 2 — CD (Pull & redémarrage automatiques sur la VM)
1. Créez la clé SSH dédiée et ajoutez les secrets GitHub (`VM_HOST`, `VM_USER`, `VM_SSH_KEY`, `VM_APP_DIR`) selon `deploy/VM_SETUP.md` (étape 4).
2. Activez `.github/workflows/02-ci-cd-ssh.yml` (et désactivez `01-ci-build.yml`).
3. Chaque `git push` sur `main` reconstruit l'image, met à jour la VM en SSH, applique les migrations Drizzle et valide `/api/health`.
4. *(Alternative Pull)* : si la VM n'expose pas SSH, `deploy/docker-compose.watchtower.yml` montre comment automatiser le pull via Watchtower avec label opt-in (`com.centurylinklabs.watchtower.enable=true`).
