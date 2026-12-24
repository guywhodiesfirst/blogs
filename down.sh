#!/bin/bash
docker compose \
  -f docker-compose.dev.yml \
  -f gateway/docker-compose.gateway.yml \
  -f services/blog-service/docker-compose.yml \
  -f services/auth-service/docker-compose.yml \
  -f services/interaction-service/docker-compose.yml \
  down