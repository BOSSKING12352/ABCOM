### Backend Dockerfile for Cloud Run / Container Registry
FROM node:22-bullseye-slim AS builder
WORKDIR /workspace

# Install deps
COPY backend/package.json backend/package-lock.json* ./backend/
RUN cd backend && npm install --production=false

# Copy source
COPY backend ./backend

# Generate Prisma client (if using prisma)
WORKDIR /workspace/backend
RUN npx prisma generate || true

FROM node:22-bullseye-slim
WORKDIR /app
COPY --from=builder /workspace/backend /app

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000
CMD ["node", "src/index.js"]
