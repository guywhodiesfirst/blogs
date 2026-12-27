#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

COMPOSE_ARGS=()

for env_file in .env services/{interaction,blog,auth}-service/.env gateway/.env; do
  if [[ -f "$env_file" ]]; then
    COMPOSE_ARGS+=(--env-file "$env_file")
  fi
done

COMPOSE_ARGS+=(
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