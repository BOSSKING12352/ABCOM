### Frontend Dockerfile (Vite build served with static server)
FROM node:22-bullseye-slim AS build
WORKDIR /workspace
COPY frontend/package.json frontend/package-lock.json* ./frontend/
RUN cd frontend && npm install
COPY frontend ./frontend
WORKDIR /workspace/frontend
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /workspace/frontend/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
