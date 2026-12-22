#!/bin/bash
set -euo pipefail

: "${APP_KEY:?is missing. See \"Host it\" in the readme.}"

# Only root can take ownership of the volume. Everything after this runs as an ordinary user.
if [ "$(id -u)" = 0 ]; then
    chown -R www-data:www-data /data /config
    exec setpriv --reuid=www-data --regid=www-data --clear-groups bash "$0"
fi

touch "$DB_DATABASE"
php artisan migrate --force
php artisan config:cache

# Without this, the first process of a container ignores the request to stop.
trap 'kill $(jobs -p); exit 0' TERM INT

frankenphp run --config /etc/frankenphp/Caddyfile &
php artisan schedule:work & # Deletes the expired secrets.

# Neither should ever end. If one does, stop the container, so that the platform restarts it.
wait -n || true
exit 1
