#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NAMESPACE="chat-app"
DOCKER_USER="amarjeetkumart"
TAG=""
APPLY_MANIFESTS="false"

usage() {
  cat <<EOF
Usage:
  $(basename "$0") --tag <tag> [--namespace <namespace>] [--docker-user <dockerhub-user>] [--apply-manifests]

Examples:
  $(basename "$0") --tag v1.3.0
  $(basename "$0") --tag social-privacy --docker-user mydockerid
  $(basename "$0") --tag v2 --apply-manifests

What this script does:
  1) Build backend and frontend Docker images
  2) Push both images to registry
  3) Update Kubernetes deployments to the new tag
  4) Wait for rollout to complete
  5) Optionally update kubenet deployment YAML files (with --apply-manifests)
EOF
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Error: required command '$1' not found." >&2
    exit 1
  fi
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --tag)
      TAG="${2:-}"
      shift 2
      ;;
    --namespace)
      NAMESPACE="${2:-}"
      shift 2
      ;;
    --docker-user)
      DOCKER_USER="${2:-}"
      shift 2
      ;;
    --apply-manifests)
      APPLY_MANIFESTS="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ -z "$TAG" ]]; then
  echo "Error: --tag is required." >&2
  usage
  exit 1
fi

require_cmd docker
require_cmd kubectl

BACKEND_IMAGE="${DOCKER_USER}/chatapp-backend:${TAG}"
FRONTEND_IMAGE="${DOCKER_USER}/chatapp-frontend:${TAG}"

echo "[1/5] Building backend image: ${BACKEND_IMAGE}"
docker build -t "${BACKEND_IMAGE}" "${ROOT_DIR}/backend"

echo "[2/5] Building frontend image: ${FRONTEND_IMAGE}"
docker build -t "${FRONTEND_IMAGE}" "${ROOT_DIR}/frontend"

echo "[3/5] Pushing images"
docker push "${BACKEND_IMAGE}"
docker push "${FRONTEND_IMAGE}"

echo "[4/5] Updating running deployments in namespace '${NAMESPACE}'"
kubectl -n "${NAMESPACE}" set image deployment/backend chat-backend="${BACKEND_IMAGE}"
kubectl -n "${NAMESPACE}" set image deployment/frontend chat-frontend="${FRONTEND_IMAGE}"

echo "Waiting for rollouts..."
kubectl -n "${NAMESPACE}" rollout status deployment/backend
kubectl -n "${NAMESPACE}" rollout status deployment/frontend

if [[ "${APPLY_MANIFESTS}" == "true" ]]; then
  echo "[5/5] Updating kubenet manifest image tags"
  sed -i "s|image: .*/chatapp-backend:.*|image: ${BACKEND_IMAGE}|" "${ROOT_DIR}/kubenet/backend-deployment.yml"
  sed -i "s|image: .*/chatapp-frontend:.*|image: ${FRONTEND_IMAGE}|" "${ROOT_DIR}/kubenet/frontend-deployment.yml"

  echo "Applying updated deployment manifests"
  kubectl apply -f "${ROOT_DIR}/kubenet/backend-deployment.yml"
  kubectl apply -f "${ROOT_DIR}/kubenet/frontend-deployment.yml"
fi

echo "Done."
echo "Backend image:  ${BACKEND_IMAGE}"
echo "Frontend image: ${FRONTEND_IMAGE}"
