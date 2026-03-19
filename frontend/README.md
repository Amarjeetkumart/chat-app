# Frontend - Realtime Chat App

This is the React + Vite frontend for the Full Stack Realtime Chat App.

## Tech

- React
- Vite
- TailwindCSS
- Zustand
- Axios
- Socket.io client

## Local Development

From the `frontend` directory:

```bash
npm install
npm run dev
```

Default URL:

- http://localhost:5173

## Build

```bash
npm run build
```

Build output is generated in `dist/`.

## Preview Production Build

```bash
npm run preview
```

## Docker

Build image from project root:

```bash
docker build -t chatapp-frontend ./frontend
```

Run container:

```bash
docker run -d --name chatapp-frontend -p 80:80 chatapp-frontend
```

## Notes

- In Kubernetes, frontend is served by Nginx and communicates with backend through ingress/service routing.
- API and Socket.io requests are proxied through frontend Nginx configuration.
