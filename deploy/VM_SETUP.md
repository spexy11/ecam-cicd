# Guide de préparation de la VM Linux (Étudiants ECAM)

Ce guide couvre la préparation de votre VM pour la **Phase 1 (pull manuel depuis GHCR)** puis la **Phase 2 (CD automatisé via SSH)**.

---

## 1. Créer un compte de déploiement dédié (ne pas utiliser `root`)

```bash
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG docker deploy
sudo mkdir -p /opt/ecam-demo
sudo chown -R deploy:deploy /opt/ecam-demo
```

Vérifiez que Docker et Docker Compose v2 fonctionnent sous `deploy` :

```bash
sudo -iu deploy
docker --version
docker compose version
```

---

## 2. Copier les fichiers de production sur la VM

En production, la VM **ne contient ni le code source, ni Node.js** : uniquement le fichier Compose et le `.env` local.

```bash
cd /opt/ecam-demo
# Copiez docker-compose.prod.yml et créez votre .env à partir de .env.example
cp .env.example .env
chmod 600 .env
nano .env
```

Dans `.env`, renseignez au minimum :

```dotenv
POSTGRES_USER=app
POSTGRES_PASSWORD=<mot_de_passe_fort>
POSTGRES_DB=appdb
IMAGE_NAME=ghcr.io/<votre-user-github>/<votre-repo>
IMAGE_TAG=latest
APP_PORT=3000
```

---

## 3. Authentification sur GHCR (Phase 1 — Pull manuel)

Si votre package GHCR est **privé**, créez un *Personal Access Token (classic)* sur GitHub avec le seul droit `read:packages`, puis connectez la VM une seule fois :

```bash
echo "$GHCR_PAT" | docker login ghcr.io -u <votre-user-github> --password-stdin
```

Lancez ensuite le déploiement manuel :

```bash
docker compose -f docker-compose.prod.yml pull app
docker compose -f docker-compose.prod.yml up -d
curl -s http://127.0.0.1:3000/api/health
```

---

## 4. Activer l'accès SSH pour GitHub Actions (Phase 2 — CD automatisé)

### 4.1 Générer une paire de clés SSH dédiée (sur votre poste ou sur la VM)

```bash
ssh-keygen -t ed25519 -C "github-actions-ecam-deploy" -f ~/.ssh/gha_deploy -N ""
```

### 4.2 Autoriser la clé publique sur la VM (`deploy`)

```bash
mkdir -p /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
cat gha_deploy.pub >> /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
```

### 4.3 Configurer les Secrets GitHub du dépôt

Dans **Settings → Secrets and variables → Actions → New repository secret**, créez :

| Secret | Exemple |
| :--- | :--- |
| `VM_HOST` | `203.0.113.42` ou `vm-etudiant.ecam.be` |
| `VM_USER` | `deploy` |
| `VM_SSH_KEY` | Contenu complet de la clé privée `gha_deploy` |
| `VM_SSH_PORT` | `22` (optionnel) |
| `VM_APP_DIR` | `/opt/ecam-demo` |

Activez enfin le déclencheur `push` dans `.github/workflows/02-ci-cd-ssh.yml` et poussez un commit sur `main` !
