# kubenet Deployment Guide

This directory contains Kubernetes manifests for deploying the chat app on Minikube.

## Files

- namespace.yml: Namespace for all app resources.
- mongodb-pv.yml: PersistentVolume for MongoDB data.
- mongodb-pvc.yml: PersistentVolumeClaim bound to mongodb-pv.
- mongodb-deployment.yml: MongoDB deployment.
- mongodb-service.yml: ClusterIP service for MongoDB.
- backend-deployment.yml: Backend API deployment.
- backend-secret.example.yml: Example secret manifest for backend credentials.
- backend-service.yml: ClusterIP service for backend.
- frontend-deployment.yml: Frontend deployment (Nginx container).
- frontend-service.yml: ClusterIP service for frontend.
- ingress.yml: Ingress routing for chatapp.local.

## Prerequisites

- Minikube running
- kubectl configured for your Minikube context
- Ingress addon enabled

## Deploy

Run from project root:

```bash
npm run k8s:cleanup-legacy
```

The command above is a one-time migration step for older resource names.

Create backend secrets first (copy and fill your real values):

```bash
cp kubenet/backend-secret.example.yml kubenet/backend-secret.yml
# edit kubenet/backend-secret.yml and set JWT + Cloudinary values
kubectl apply -f kubenet/backend-secret.yml
```

Note: If you change JWT_SECRET for an existing deployment, existing browser sessions become invalid. Log out and log in again (or clear site cookies) after applying the new secret.

```bash
kubectl apply -f kubenet/namespace.yml
kubectl apply -f kubenet/mongodb-pv.yml
kubectl apply -f kubenet/mongodb-pvc.yml
kubectl apply -f kubenet/mongodb-deployment.yml
kubectl apply -f kubenet/mongodb-service.yml
kubectl apply -f kubenet/backend-secret.yml
kubectl apply -f kubenet/backend-deployment.yml
kubectl apply -f kubenet/backend-service.yml
kubectl apply -f kubenet/frontend-deployment.yml
kubectl apply -f kubenet/frontend-service.yml
kubectl apply -f kubenet/ingress.yml
```

Or use the root script:

```bash
npm run k8s:apply
```

## Enable Ingress

```bash
minikube addons enable ingress
minikube tunnel
```

Keep `minikube tunnel` running in a separate terminal.

Add host mapping:

```bash
echo "127.0.0.1 chatapp.local" | sudo tee -a /etc/hosts
```

Open:

- http://chatapp.local

## Verify

```bash
kubectl get pods -n chat-app
kubectl get svc -n chat-app
kubectl get ingress -n chat-app
kubectl logs deployment/backend -n chat-app
kubectl logs deployment/frontend -n chat-app
```

## Cleanup

```bash
npm run k8s:delete
```

Or manually:

```bash
kubectl delete -f kubenet/ingress.yml --ignore-not-found
kubectl delete -f kubenet/frontend-service.yml --ignore-not-found
kubectl delete -f kubenet/frontend-deployment.yml --ignore-not-found
kubectl delete -f kubenet/backend-service.yml --ignore-not-found
kubectl delete -f kubenet/backend-deployment.yml --ignore-not-found
kubectl delete -f kubenet/mongodb-service.yml --ignore-not-found
kubectl delete -f kubenet/mongodb-deployment.yml --ignore-not-found
kubectl delete -f kubenet/mongodb-pvc.yml --ignore-not-found
kubectl delete -f kubenet/mongodb-pv.yml --ignore-not-found
kubectl delete -f kubenet/backend-secret.yml --ignore-not-found
kubectl delete -f kubenet/namespace.yml --ignore-not-found
```
