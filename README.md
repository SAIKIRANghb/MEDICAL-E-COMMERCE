# Medical E-Commerce Platform

A full-stack medical e-commerce application for browsing medicines and healthcare products, managing carts, placing orders, processing payments, reviewing products, and administering inventory, users, orders, payments, and reviews.

The repository contains:

- **Spring Boot backend** for REST APIs, authentication, business logic, persistence, uploads, and deployment.
- **Vite React storefront** for customer and seller/admin-facing product workflows.
- **React admin app** under `Frontend/preadmin-app` for dashboard-style administration.
- **Docker and Render deployment config** for the backend service.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Java 17, Spring Boot 3.2, Spring Web, Spring Security, Spring Data JPA |
| Database | PostgreSQL |
| Auth | JWT bearer tokens, BCrypt password hashing |
| Cache / messaging dependencies | Redis, Kafka |
| Mapping / boilerplate | MapStruct, Lombok |
| Frontend | React 18, Vite, React Router, Axios, MUI, Ant Design, PrimeReact |
| Admin app | React 17, Create React App, Material UI, Recharts |
| Deployment | Docker, Render Blueprint |

## Architecture

```mermaid
flowchart LR
    Customer[Customer Browser] --> Storefront[Vite React Storefront]
    Admin[Admin / Seller Browser] --> Storefront
    Admin --> AdminApp[React Admin App]

    Storefront -->|REST JSON / multipart uploads| API[Spring Boot REST API]
    AdminApp -->|REST JSON| API

    API --> Security[Spring Security + JWT]
    Security --> Controllers[Controllers]
    Controllers --> Services[Service Layer]
    Services --> Repositories[Spring Data JPA Repositories]
    Repositories --> DB[(PostgreSQL)]

    Services --> Payment[Payment Strategy Registry]
    Payment --> MockGateway[Mock / Pluggable Payment Gateways]

    Services --> Uploads[Local Product Image Storage]
    API --> Actuator[Actuator Health Check]

    API -. optional .-> Redis[(Redis Cache)]
    API -. optional .-> Kafka[(Kafka Broker)]
```

### Backend Package Layout

```text
src/main/java/com/medical/ecommerce
|-- config        # Security and static upload resource config
|-- controller    # REST API controllers
|-- domain        # JPA entities and enums
|-- dto           # Request and response payloads
|-- exception     # API error handling
|-- factory       # Order and payment creation helpers
|-- gateway       # Payment gateway abstraction
|-- mapper        # MapStruct mappers
|-- repository    # Spring Data repositories
|-- service       # Business logic
|-- strategy      # Payment strategy implementations
|-- util          # JWT helpers
`-- validation    # Custom validators
```

### Request Flow

1. React clients call `/api/v1/...` endpoints.
2. Spring Security allows public auth, product browsing, product reviews, health checks, and uploaded product images.
3. Protected endpoints require `Authorization: Bearer <token>`.
4. Controllers validate DTOs and delegate to services.
5. Services enforce ownership/business rules, update entities, call payment strategies, and persist through repositories.
6. PostgreSQL stores users, products, inventory, carts, orders, payments, reviews, and addresses.
7. Product images are stored locally under `uploads/product-images` and served from `/uploads/product-images/...`.

## Core Features

- Customer registration and login with JWT authentication.
- Product catalog, category filtering, and search.
- Cart management with item add/update/remove.
- Address management for authenticated users.
- Checkout and order creation.
- Payment initiation, status lookup, and polling.
- Product reviews.
- Admin-only user, product, inventory, order, payment, review, and dashboard APIs.
- Product image upload support for admin product creation.
- Dockerized backend deployment with Render Blueprint support.

## API Overview

Base URL:

```text
http://localhost:8080/api/v1
```

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login` |
| Products | `GET /products`, `GET /products/{id}`, `GET /products/search`, `GET /products/categories`, `GET /products/categories/all` |
| Cart | `GET /cart`, `POST /cart/items`, `PUT /cart/items/{itemId}`, `DELETE /cart/items/{itemId}` |
| Orders | `POST /orders`, `POST /orders/checkout`, `GET /orders`, `GET /orders/{orderReference}`, `PUT /orders/{orderReference}/address` |
| Payments | `POST /payments`, `GET /payments/{orderReference}`, `GET /payments/{orderReference}/poll` |
| Reviews | `POST /reviews`, `GET /reviews/product/{productId}`, `GET /reviews/user/{userId}` |
| Users | `GET /users/me`, `GET /users/addresses`, `POST /users/addresses`, `PUT /users/addresses/{addressId}` |
| Admin | `/admin/users`, `/admin/products`, `/admin/orders`, `/admin/payments`, `/admin/reviews`, `/admin/dashboard/stats` |
| Health | `GET /actuator/health` |

## Prerequisites

- Java 17
- Maven 3.9+
- Node.js 18+
- PostgreSQL
- Optional: Redis and Kafka if you want to run those integrations locally

## Backend Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE medical_ecommerce;
```

Configure environment variables as needed:

```text
DB_URL=jdbc:postgresql://localhost:5432/medical_ecommerce
DB_USERNAME=postgres
DB_PASSWORD=password
JWT_SECRET=replace-with-a-long-random-secret
JPA_DDL_AUTO=update
PORT=8080
```

Run the backend:

```bash
mvn spring-boot:run
```

Build the backend jar:

```bash
mvn clean package
```

Run tests:

```bash
mvn test
```

## Frontend Setup

The main storefront lives in `Frontend`.

```bash
cd Frontend
npm install
npm run dev
```

By default, the frontend uses:

```text
VITE_API_BASE_URL=/api/v1
```

For a separately hosted backend, create `Frontend/.env`:

```text
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Build the storefront:

```bash
npm run build
```

## Admin App Setup

The older dashboard app lives in `Frontend/preadmin-app`.

```bash
cd Frontend/preadmin-app
npm install
npm start
```

Build it:

```bash
npm run build
```

## Docker

Build and run the backend container:

```bash
docker build -t medical-ecommerce-backend .
docker run --rm -p 8080:8080 ^
  -e DB_URL=jdbc:postgresql://host.docker.internal:5432/medical_ecommerce ^
  -e DB_USERNAME=postgres ^
  -e DB_PASSWORD=password ^
  -e JWT_SECRET=replace-with-a-long-random-secret ^
  medical-ecommerce-backend
```

On Linux/macOS shells, replace `^` with `\`.

## Render Deployment

This repo includes `render.yaml` and a Dockerfile for backend deployment.

1. Push the repository to GitHub or GitLab.
2. Create a Render Blueprint from the repository.
3. Render provisions:
   - Backend Docker web service
   - PostgreSQL database
   - Redis-compatible Key Value service
4. Set the frontend API URL to:

```text
VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api/v1
```

More Render details are in `RENDER_DEPLOYMENT.md`.

## Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | `dev` | Active Spring profile |
| `DB_URL` | `jdbc:postgresql://localhost:5432/medical_ecommerce` | JDBC database URL |
| `DB_USERNAME` | `postgres` | Database username |
| `DB_PASSWORD` | `password` | Database password |
| `JPA_DDL_AUTO` | `update` | Hibernate schema mode |
| `JWT_SECRET` | development secret | JWT signing key |
| `PORT` | `8080` | Backend HTTP port |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | Kafka bootstrap servers |
| `VITE_API_BASE_URL` | `/api/v1` | Frontend API root |
| `APP_CORS_ALLOWED_ORIGINS` | localhost and production Vercel origin | Comma-separated frontend origins allowed by backend CORS |

For the deployed Vercel frontend, set:

```text
VITE_API_BASE_URL=https://medical-ecommerce-backend.onrender.com/api/v1
```

For the deployed Render backend, set:

```text
APP_CORS_ALLOWED_ORIGINS=https://medical-e-commerce-mu.vercel.app
```

## Product Categories

The backend supports these product categories:

- General
- Personal Care
- Baby Care
- Home Medical
- Prescription Medicine
- OTC Medicine
- Wellness
- First Aid

## Security Notes

- Public endpoints include registration, login, product browsing, product review lookup, product image URLs, and health checks.
- All cart, order, payment, user profile, user review creation, and address APIs require JWT authentication.
- Admin APIs require the `ADMIN` role.
- Passwords are hashed with BCrypt.
- Use a strong production `JWT_SECRET`; do not use the development default outside local testing.

## Uploads

Product images are saved to:

```text
uploads/product-images
```

They are served publicly from:

```text
/uploads/product-images/<filename>
```

For production, use a persistent disk or object storage so uploaded images survive container restarts and redeploys.

## Useful Commands

```bash
# Backend
mvn spring-boot:run
mvn clean package
mvn test

# Storefront
cd Frontend
npm run dev
npm run build
npm run lint

# Admin app
cd Frontend/preadmin-app
npm start
npm run build
```

## Repository Notes

- Backend source: `src/main/java/com/medical/ecommerce`
- Backend config: `src/main/resources/application.yml`
- Main frontend: `Frontend/src`
- Admin dashboard app: `Frontend/preadmin-app`
- Deployment config: `Dockerfile`, `docker-entrypoint.sh`, `render.yaml`
