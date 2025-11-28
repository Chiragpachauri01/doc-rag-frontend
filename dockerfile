# -------------------------
# 1. Builder Stage
# -------------------------
FROM node:20.11.0 AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy project files
COPY . .

# Build nextjs app
RUN npm run build

# -------------------------
# 2. Runner Stage
# -------------------------
FROM node:20.11.0 AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copy ONLY what is needed to run "next start"
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["npm", "run", "start"]
