set -eu

: "${DJANGO_SECRET_KEY:?DJANGO_SECRET_KEY is required}"
: "${GROQ_API_KEY:?GROQ_API_KEY is required}"

python manage.py migrate --noinput
python manage.py collectstatic --noinput

gunicorn chatbot_backend.wsgi:application --bind 127.0.0.1:8000 --threads 4 --timeout 300 &
env -u GROQ_API_KEY -u DJANGO_SECRET_KEY HOSTNAME=127.0.0.1 PORT=3000 node /app/frontend/server.js &
nginx -g 'daemon off;' &

wait -n
exit 1
