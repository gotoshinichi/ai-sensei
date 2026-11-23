FROM node:22.23.4-bookworm-slim AS web
WORKDIR /app
COPY package.json ./
COPY apps/web/package*.json ./apps/web/
RUN npm ci --prefix apps/web
COPY apps/web ./apps/web
COPY content ./content
COPY scripts/check-node-version.mjs ./scripts/check-node-version.mjs
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm --prefix apps/web run build

FROM node:22.23.4-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY apps/api/requirements-lock.txt /tmp/requirements.txt
RUN python3 -m venv /opt/venv && /opt/venv/bin/pip install --no-cache-dir -r /tmp/requirements.txt
ENV PATH="/opt/venv/bin:$PATH" NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY --from=web --chown=node:node /app /app
COPY --chown=node:node apps/api ./apps/api
COPY --chown=node:node scripts/start.mjs ./scripts/start.mjs
COPY --chown=node:node scripts/check_chat_log_upload.py ./scripts/check_chat_log_upload.py
USER node
EXPOSE 10000
CMD ["node", "scripts/start.mjs"]
