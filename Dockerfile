FROM node:24-bookworm-slim AS frontend

WORKDIR /frontend
ENV CI=true NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_URL=https://nebiralbot.ir/api
COPY nebiral-ai-front/package*.json ./
RUN npm ci
COPY nebiral-ai-front/ ./
RUN npm run build

FROM python:3.14-slim-bookworm

ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 NEXT_TELEMETRY_DISABLED=1 DJANGO_DATABASE=/data/db.sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends nginx supervisor libcap2-bin libstdc++6 libatomic1 && rm -rf /var/lib/apt/lists/*
COPY --from=frontend /usr/local/bin/node /usr/local/bin/node
WORKDIR /app/backend
COPY chatbot_backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt gunicorn
COPY chatbot_backend/ ./
COPY --from=frontend --chown=www-data:www-data /frontend/.next/standalone/ /app/frontend/
COPY --from=frontend /frontend/.next/static/ /app/frontend/.next/static/
COPY --from=frontend /frontend/public/ /app/frontend/public/
COPY nginx/nginx.conf /etc/nginx/nginx.conf
COPY supervisord.conf /etc/supervisord.conf
RUN mkdir -p /data /app/static && chown www-data:www-data /data /app/static
RUN setcap cap_net_bind_service=+ep /usr/sbin/nginx && nginx -t && node --version && supervisord --version
USER www-data
VOLUME ["/data"]
EXPOSE 80
CMD ["sh", "-ec", "python manage.py migrate --noinput && python manage.py collectstatic --noinput && exec supervisord -c /etc/supervisord.conf"]
