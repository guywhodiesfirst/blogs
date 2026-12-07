#!/bin/bash
docker compose -f docker-compose.dev.yml -f services/blog-service/docker-compose.yml -f services/auth-service/docker-compose.yml up -d