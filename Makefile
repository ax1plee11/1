
.PHONY: up down down-v build logs ps restart

# Start the application in foreground.
up:
	docker compose up --build

# Stop containers without deleting database data.
down:
	docker compose down

# WARNING: Also deletes PostgreSQL data.
down-v:
	docker compose down --volumes

# Build images.
build:
	docker compose build

# Follow application logs.
logs:
	docker compose logs -f app

# Show container status.
ps:
	docker compose ps

# Restart application containers.
restart:
	docker compose restart app
