# Full Stack Realtime Chat App

[![Fork Button](https://img.shields.io/github/forks/Amarjeetkumart/chat-app?style=social)](https://github.com/Amarjeetkumart/chat-app/fork)

A production-style realtime chat platform built with React, Node.js, Socket.io, MongoDB, Docker, and Kubernetes.

Repository: https://github.com/Amarjeetkumart/chat-app.git

## Overview

This project includes:

- Realtime 1-to-1 messaging using Socket.io
- JWT-based authentication and protected APIs
- Profile image upload support
- Online/offline user status
- Containerized services with Docker
- Kubernetes manifests for local cluster deployment (Minikube)

## Tech Stack

- Frontend: React, Vite, TailwindCSS, Zustand
- Backend: Node.js, Express, Socket.io, Mongoose
- Database: MongoDB
- Web Server: Nginx
- Platform: Docker, Kubernetes, Minikube
- CI/CD: Jenkinsfile included

## Repository Structure

```text
.
|- backend/
|- frontend/
|- kubenet/        # Minikube-oriented manifests
|- docker-compose.yml
|- Jenkinsfile
```

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- kubectl
- Minikube

## Environment Variables

Create a `.env` file for backend runtime values:

```env
MONGODB_URI=mongodb://admin:password@mongodb:27017/chatdb?authSource=admin
JWT_SECRET=replace_with_a_strong_secret
PORT=5001
NODE_ENV=production
```

## Run With Docker Compose

From the project root:

```bash
docker-compose up -d --build
```

Access:

- Frontend: http://localhost
- Backend API: http://localhost:5001

## Run With Kubernetes (Minikube)

### 1. Start cluster

```bash
minikube start
```

### 2. Deploy app

```bash
cd kubenet
kubectl apply -f namespace.yml
kubectl apply -f mongodb-pv.yml
kubectl apply -f mongodb-pvc.yml
kubectl apply -f mongodb-deployment.yml
kubectl apply -f mongodb-service.yml
kubectl apply -f backend-deployment.yml
kubectl apply -f backend-service.yml
kubectl apply -f frontend-deployment.yml
kubectl apply -f frontend-service.yml
kubectl apply -f ingress.yml
```

### 3. Enable ingress and tunnel

```bash
minikube addons enable ingress
minikube tunnel
```

Run `minikube tunnel` in a separate terminal while testing ingress.

### 4. Add host entry

```bash
echo "127.0.0.1 chatapp.local" | sudo tee -a /etc/hosts
```

### 5. Open app

- http://chatapp.local

## Health and Debug Commands

```bash
kubectl get pods -n chat-app
kubectl get svc -n chat-app
kubectl get ingress -n chat-app
kubectl logs deployment/backend -n chat-app
kubectl logs deployment/frontend -n chat-app
```

## Update Backend Image

Use these commands to rebuild and update the backend image for feature updates:

```bash
# Rebuild backend image
docker build -t <docker-username>/chatapp-backend:latest ./backend

# Push to registry (if using Docker Hub)
docker push <docker-username>/chatapp-backend:latest

# Restart backend pods to pull new image
kubectl rollout restart deployment/backend -n chat-app
kubectl rollout status deployment/backend -n chat-app
```

## One-Command Build, Push, and Rollout

Use this script to build backend/frontend images, push them, update deployment image tags, and wait for rollout:

```bash
./kubenet/build_push_rollout.sh --tag v1.0.0
```

Optional flags:

```bash
# custom namespace and docker user
./kubenet/build_push_rollout.sh --tag social-privacy --namespace chat-app --docker-user amarjeetkumart

# also update kubenet deployment YAML image tags and apply them
./kubenet/build_push_rollout.sh --tag social-privacy --apply-manifests
```

## Common Issues

- `apiVersion not set`
	- Cause: YAML typo like `appVersion`
	- Fix: use `apiVersion` in manifests

- `MONGODB_URI environment variable is required`
	- Cause: backend env vars missing
	- Fix: ensure `MONGODB_URI` is present in backend deployment

- `secretOrPrivateKey must have a value`
	- Cause: missing `JWT_SECRET`
	- Fix: add `JWT_SECRET` in backend environment

- `The connection to the server localhost:8080 was refused`
	- Cause: running `kubectl` with `sudo` without kubeconfig
	- Fix: run `kubectl` as your normal user

## Project Snapshots

![Settings](frontend/public/settings.png)
![Chat](frontend/public/chat.png)
![Logout](frontend/public/logout.png)
![Login](frontend/public/login.png)

## Contributing

Issues and pull requests are welcome.

1. Fork the repo
2. Create a feature branch
3. Commit changes
4. Open a pull request

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).














