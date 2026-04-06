# 🛒 Dockerized Microservices E-Commerce App

A fully containerized, microservices-based e-commerce application orchestrated with **Docker Compose**. Each service is independently deployable, uses its own dedicated database, and communicates through an **Nginx API Gateway**.

---

## 📐 Architecture Overview

```
                        ┌─────────────────────────────────────┐
                        │          Client / Browser           │
                        └──────────────┬──────────────────────┘
                                       │ HTTP :80
                        ┌──────────────▼──────────────────────┐
                        │      Nginx API Gateway (:80)        │
                        │  /users  → user-service   (:5001)   │
                        │  /products → product-service(:5002) │
                        │  /orders → order-service  (:5003)   │
                        └──────┬────────────┬────────┬────────┘
                               │            │        │
               ┌───────────────▼┐  ┌────────▼─┐  ┌──▼───────────┐
               │  User Service  │  │ Product  │  │ Order Service│
               │  (Python/Flask)│  │ Service  │  │ (Node.js/    │
               │   Port: 5001   │  │(Node.js) │  │  Express)    │
               │                │  │Port:5002 │  │  Port: 5003  │
               └───────┬────────┘  └────┬─────┘  └──────┬───────┘
                       │               │               │
              ┌────────▼──────┐  ┌─────▼──────┐  ┌────▼──────┐
              │  PostgreSQL   │  │  MongoDB   │  │   Redis   │
              │  (user-db)    │  │(product-db)│  │(order-    │
              │  Port: 5432   │  │Port: 27017 │  │ cache)    │
              └───────────────┘  └────────────┘  └───────────┘
```

---

## 🧩 Services

| Service          | Technology         | Port  | Database             | Description                         |
|------------------|--------------------|-------|----------------------|-------------------------------------|
| `gateway`        | Nginx (Alpine)     | 80    | —                    | Reverse proxy & API gateway         |
| `user-service`   | Python 3.11 / Flask| 5001  | PostgreSQL 15        | User management API                 |
| `product-service`| Node.js 20 / Express| 5002 | MongoDB 7            | Product catalog API                 |
| `order-service`  | Node.js 20 / Express| 5003 | Redis 7 (cache)      | Order processing API                |
| `user-db`        | PostgreSQL 15      | 5432  | —                    | Persistent storage for users        |
| `product-db`     | MongoDB 7          | 27017 | —                    | Persistent storage for products     |
| `order-cache`    | Redis 7 (Alpine)   | 6379  | —                    | In-memory cache for orders          |

---

## 📁 Project Structure

```
Dockerized-Microservices-E-Commerce-App/
│
├── docker-compose.yml          # Orchestrates all services
│
├── nginx/
│   ├── nginx.conf              # Reverse proxy routing rules
│   └── site/
│       └── welcome.html        # Landing page served at /
│
├── user-service/
│   ├── Dockerfile              # Python 3.11-slim image
│   ├── app.py                  # Flask app — /users, /health
│   └── requirements.txt        # flask, psycopg2-binary
│
├── product-service/
│   ├── Dockerfile              # Node.js 20-alpine image
│   ├── index.js                # Express app — /products, /health
│   ├── product-list.html       # Product listing UI page
│   └── package.json
│
└── order-service/
    ├── Dockerfile              # Node.js 20 image
    ├── index.js                # Express app — /orders, /health
    ├── order-form.html         # Order form UI page
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites

Ensure the following are installed on your machine:

| Tool           | Version   | Install Guide                          |
|----------------|-----------|----------------------------------------|
| Docker         | ≥ 24.x    | [docs.docker.com](https://docs.docker.com/get-docker/) |
| Docker Compose | ≥ 2.x     | Bundled with Docker Desktop            |
| Git            | Any       | [git-scm.com](https://git-scm.com/)   |

---

### 1. Clone the Repository

```bash
git clone https://github.com/SatyamMauryakit/Dockerized-Microservices-E-Commerce-App.git
cd Dockerized-Microservices-E-Commerce-App
```

### 2. Build & Start All Services

```bash
docker compose up --build
```

> 💡 Add `-d` flag to run in detached (background) mode:
> ```bash
> docker compose up --build -d
> ```

Docker Compose will:
1. Build Docker images for `user-service`, `product-service`, and `order-service`
2. Pull images for `nginx`, `postgres`, `mongo`, and `redis`
3. Start all containers in the correct dependency order
4. Wait for databases to pass health checks before starting app services

### 3. Verify All Containers Are Running

```bash
docker compose ps
```

Expected output:

```
NAME              IMAGE              STATUS          PORTS
gateway           nginx:alpine       Up              0.0.0.0:80->80/tcp
user-service      <built>            Up              0.0.0.0:5001->5001/tcp
product-service   <built>            Up              0.0.0.0:5002->5002/tcp
order-service     <built>            Up              0.0.0.0:5003->5003/tcp
user-db           postgres:15        Up (healthy)    0.0.0.0:5432->5432/tcp
product-db        mongo:7            Up (healthy)    0.0.0.0:27017->27017/tcp
order-cache       redis:7-alpine     Up (healthy)    0.0.0.0:6379->6379/tcp
```

---

## 🌐 API Endpoints

All routes are accessible through the **Nginx gateway on port 80**:

| Method | Endpoint     | Description                         | Direct Port |
|--------|--------------|-------------------------------------|-------------|
| GET    | `/`          | Welcome landing page                | —           |
| GET    | `/users`     | List all users (JSON)               | `:5001`     |
| GET    | `/products`  | Product listing page (HTML)         | `:5002`     |
| GET    | `/orders`    | Order form page (HTML)              | `:5003`     |
| POST   | `/orders`    | Submit a new order (JSON body)      | `:5003`     |
| GET    | `/health`    | Health check (per service)          | each port   |

### Example Requests

```bash
# Welcome page
curl http://localhost/

# Get all users
curl http://localhost/users

# View products page
curl http://localhost/products

# Place an order
curl -X POST http://localhost/orders \
  -H "Content-Type: application/json" \
  -d '{"product_id": "abc123", "quantity": 2}'

# Direct health checks
curl http://localhost:5001/health
curl http://localhost:5002/health
curl http://localhost:5003/health
```

---

## ⚙️ Environment Variables

Environment variables are configured inside `docker-compose.yml`. Override them as needed.

### User Service
| Variable  | Default     | Description            |
|-----------|-------------|------------------------|
| `DB_HOST` | `user-db`   | PostgreSQL host        |
| `DB_NAME` | `users`     | Database name          |
| `DB_USER` | `postgres`  | Database username      |
| `DB_PASS` | `secret`    | Database password      |

### Product Service
| Variable    | Default                      | Description           |
|-------------|------------------------------|-----------------------|
| `MONGO_URI` | `mongodb://product-db:27017` | MongoDB connection URI|

### Order Service
| Variable    | Default                   | Description             |
|-------------|---------------------------|-------------------------|
| `REDIS_URL` | `redis://order-cache:6379`| Redis connection URL    |

---

## 🏥 Health Checks

All databases include Docker health checks to ensure services only start when their dependencies are ready:

| Container     | Health Check Command                        | Interval | Retries |
|---------------|---------------------------------------------|----------|---------|
| `user-db`     | `pg_isready -U postgres -d users`           | 5s       | 10      |
| `product-db`  | `mongosh --eval "db.adminCommand('ping')"` | 5s       | 10      |
| `order-cache` | `redis-cli ping`                            | 5s       | 10      |

---

## 🛑 Stopping the Application

```bash
# Stop all containers
docker compose down

# Stop and remove volumes (wipes database data)
docker compose down -v
```

---

## 🔧 Useful Docker Commands

```bash
# View logs for all services
docker compose logs -f

# View logs for a specific service
docker compose logs -f user-service
docker compose logs -f product-service
docker compose logs -f order-service

# Rebuild a single service
docker compose up --build user-service

# Restart a single service
docker compose restart order-service

# Execute a shell inside a running container
docker exec -it user-service sh
docker exec -it user-db psql -U postgres -d users
docker exec -it product-db mongosh
docker exec -it order-cache redis-cli
```

---

## 🗄️ Data Persistence

Persistent Docker volumes are used to retain database data across container restarts:

| Volume           | Used By      | Mounted At                    |
|------------------|--------------|-------------------------------|
| `user-db-data`   | `user-db`    | `/var/lib/postgresql/data`    |
| `product-db-data`| `product-db` | `/data/db`                    |

> Redis (`order-cache`) does **not** use a persistent volume — cached order data is ephemeral by design.

---

## 🌐 Networking

All services communicate on a shared Docker bridge network named `app-network`. The Nginx gateway routes external HTTP traffic to the correct internal service by path prefix:

```
/users    → http://user-service:5001
/products → http://product-service:5002
/orders   → http://order-service:5003
```

Services are **not directly exposed** to the outside world (except for development convenience ports) — all production traffic flows through the gateway.

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port already in use | Stop conflicting processes: `sudo lsof -i :<port>` and `kill <PID>` |
| Service fails to start | Check logs: `docker compose logs <service-name>` |
| Database not ready | Health checks handle this automatically; wait or increase `retries` in `docker-compose.yml` |
| Cannot reach gateway | Ensure port 80 is free: `sudo lsof -i :80` |
| Containers keep restarting | Run `docker compose logs` to identify the root cause |
| Stale build cache | Force rebuild: `docker compose build --no-cache` |

---

## 📦 Tech Stack Summary

| Layer           | Technology                   |
|-----------------|------------------------------|
| Gateway/Proxy   | Nginx (Alpine)               |
| User Service    | Python 3.11, Flask, psycopg2 |
| Product Service | Node.js 20, Express, MongoDB |
| Order Service   | Node.js 20, Express, Redis   |
| User Database   | PostgreSQL 15                |
| Product Database| MongoDB 7                    |
| Order Cache     | Redis 7                      |
| Containerization| Docker, Docker Compose v2    |

---

## 👤 Author

**Satyam Maurya**  
[![GitHub](https://img.shields.io/badge/GitHub-SatyamMauryakit-181717?logo=github)](https://github.com/SatyamMauryakit)

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
