#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

ENV_FILES=(
  "services/interaction-service/.env"
  "services/blog-service/.env"
  "services/auth-service/.env"
  "gateway/.env"
)

set -a
for env_file in "${ENV_FILES[@]}"; do
  if [[ -f "$env_file" ]]; then
    # shellcheck disable=SC1090
    source "$env_file"
  fi
done
set +a

COMPOSE_ARGS=(
  -f docker-compose.dev.yml
  -f gateway/docker-compose.gateway.yml
  -f services/blog-service/docker-compose.yml
  -f services/auth-service/docker-compose.yml
  -f services/interaction-service/docker-compose.yml
)

if [[ "$#" -eq 0 ]]; then
  docker compose "${COMPOSE_ARGS[@]}" up -d --build
else
  docker compose "${COMPOSE_ARGS[@]}" "$@"
fi
