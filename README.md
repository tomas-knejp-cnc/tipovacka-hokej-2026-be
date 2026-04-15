# IIHF 2025 Backend Projects

This repository contains two backend projects:
- API (Node.js/Express)
- CMS (Strapi)

## Local Development and Testing

### API Project

To test the API container locally:

1. Build the image:
```bash
docker buildx build --load -t iihf2025-api:local .
```

2. Run the container:
```bash
docker run -p 3001:3001 --env-file .env iihf2025-api:local
```

### Strapi CMS

To test the Strapi container locally:

1. Build the image:
```bash
docker buildx build --load -t iihf2025-cms:local .
```

2. Run the container:
```bash
docker run -p 1337:1337 --env-file .env iihf2025-cms:local
```

### Environment Variables
- Make sure you have `.env` files in both project directories with the necessary configuration
- For local testing, you might want to adjust database connection strings to point to your local/development databases
- The `-p` flag maps the container port to your host machine port (format: `host_port:container_port`)

### Useful Docker Commands

Check running containers:
```bash
docker ps
```

Stop a container:
```bash
docker stop <container_id>
```

View container logs:
```bash
docker logs <container_id>
```

Access container shell:
```bash
docker exec -it <container_id> /bin/sh
```

Remove all stopped containers:
```bash
docker container prune
```

## Deployment Instructions

### Prerequisites
- AWS CLI installed and configured with `cnc-tipovacka` profile
- Docker installed with buildx support

### API Project Deployment

To build and deploy the API project to ECR, run the following command from the `api` directory:

```bash
aws ecr get-login-password --region eu-central-1 --profile=cnc-tipovacka | docker login --username AWS --password-stdin 047719643459.dkr.ecr.eu-central-1.amazonaws.com && docker buildx build --platform linux/amd64 --load --push -t 047719643459.dkr.ecr.eu-central-1.amazonaws.com/iihf2025-api:latest .
```

For faster subsequent builds with caching:

```bash
aws ecr get-login-password --region eu-central-1 --profile=cnc-tipovacka | docker login --username AWS --password-stdin 047719643459.dkr.ecr.eu-central-1.amazonaws.com && docker buildx build --platform linux/amd64 --cache-from type=local,src=/tmp/docker-cache --cache-to type=local,dest=/tmp/docker-cache --push -t 047719643459.dkr.ecr.eu-central-1.amazonaws.com/iihf2025-api:latest .
```

### Strapi CMS Deployment

To build and deploy the Strapi CMS to ECR, run the following command from the `strapi` directory:

```bash
aws ecr get-login-password --region eu-central-1 --profile=cnc-tipovacka | docker login --username AWS --password-stdin 047719643459.dkr.ecr.eu-central-1.amazonaws.com && docker buildx build --platform linux/amd64 --load --push -t 047719643459.dkr.ecr.eu-central-1.amazonaws.com/iihf2025-strapi:latest .
```

For faster subsequent builds with caching:

```bash
aws ecr get-login-password --region eu-central-1 --profile=cnc-tipovacka | docker login --username AWS --password-stdin 047719643459.dkr.ecr.eu-central-1.amazonaws.com && docker buildx build --platform linux/amd64 --cache-from type=local,src=/tmp/docker-cache-cms --cache-to type=local,dest=/tmp/docker-cache-cms --push -t 047719643459.dkr.ecr.eu-central-1.amazonaws.com/iihf2025-strapi:latest .
```

## Notes
- Make sure you're in the correct directory (`api` or `strapi`) when running these commands
- The commands use buildx for efficient multi-platform builds
- Caching options are provided for faster subsequent builds
- All images are built for linux/amd64 platform which is compatible with AWS infrastructure