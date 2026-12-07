#!/usr/bin/env bash
set -euo pipefail

# Script de déploiement manuel sur la VM (Phase 1)
# Usage :
#   ./deploy/deploy-manual.sh            -> déploie le tag latest
#   ./deploy/deploy-manual.sh sha-7f3a9c2 -> déploie un tag spécifique (ou rollback)

TAG="${1:-latest}"
export IMAGE_TAG="$TAG"

echo "[1/3] Téléchargement de l'image (tag: ${IMAGE_TAG})..."
docker compose -f docker-compose.prod.yml pull app

echo "[2/3] Redémarrage du conteneur applicatif..."
docker compose -f docker-compose.prod.yml up -d --remove-orphans

echo "[3/3] Vérification de santé (/api/health)..."
for i in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:3000/api/health; then
    echo ""
    echo "Déploiement manuel réussi."
    exit 0
  fi
  sleep 2
done

echo "Le conteneur ne répond pas sur /api/health."
docker compose -f docker-compose.prod.yml logs --tail=50 app
exit 1
