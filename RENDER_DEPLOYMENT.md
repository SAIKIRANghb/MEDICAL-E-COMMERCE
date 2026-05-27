# Render Docker Deployment

This backend is ready to deploy on Render as a Docker web service.

## Deploy With Blueprint

1. Push this repository to GitHub or GitLab.
2. In Render, create a new Blueprint and select this repo.
3. Render will read `render.yaml` and create:
   - `medical-ecommerce-backend` Docker web service
   - `medical-ecommerce-db` PostgreSQL database
   - `medical-ecommerce-cache` Key Value instance for Redis-compatible caching
4. Deploy the Blueprint.

## Deploy Manually

1. Create a new Render Web Service.
2. Set Language to `Docker`.
3. Keep Dockerfile Path as `./Dockerfile`.
4. Add a Render PostgreSQL database.
5. Set these environment variables on the web service:
   - `DATABASE_URL`: the Render Postgres internal connection string
   - `JWT_SECRET`: a long random secret
   - `SPRING_PROFILES_ACTIVE`: `prod`
   - `JPA_DDL_AUTO`: `update`
   - `SPRING_DATA_REDIS_URL`: the Render Key Value internal connection string, if using cache

The Docker entrypoint converts Render's `postgresql://...` database URL into the `jdbc:postgresql://...` format Spring Boot expects.

## Frontend API URL

If the Vite frontend is deployed separately, set:

```text
VITE_API_BASE_URL=https://<your-backend-service>.onrender.com/api/v1
```

## Notes

Uploaded product images are stored under `uploads/product-images` in the container. For durable production uploads, add a Render persistent disk mounted at `/app/uploads` or move image storage to object storage.
