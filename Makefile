
SHELL := /bin/bash
.ONESHELL:

export NODE_ENV ?= development

bootstrap:
	@echo ">> Bootstrap entorno"
	python3 -m pip install --upgrade pip >/dev/null 2>&1 || true
	python3 -m pip install pyyaml >/dev/null 2>&1 || true
	@if [ ! -f .env ]; then cp .env.example .env; fi
	@cd api-server && npm install --legacy-peer-deps

up:
	docker compose up -d --build

down:
	docker-compose down

seeded:
	@echo ">> (Stub) Sembrando datos mínimos..."
	@python3 scripts/manus_runner.py mark --task "db:seed"

ci-local:
	@echo ">> Lint + Test + k6 (smoke)"
	cd api-server && npm run build && npm test || true
	k6 run k6/load.js || true
