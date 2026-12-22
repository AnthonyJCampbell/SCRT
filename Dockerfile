# Everything SCRT needs to run, on any host that runs containers. See "Host it" in the readme.

FROM node:26-trixie-slim AS assets
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

FROM composer:2 AS packages
WORKDIR /app
COPY . .
# This stage only downloads. The extensions are those of the final image, and artisan runs there too.
RUN composer install --no-dev --no-scripts --optimize-autoloader --no-interaction --ignore-platform-req='ext-*'

FROM dunglas/frankenphp:1-php8.5-trixie
WORKDIR /app
# APCu is memory that all requests share. The limit on new links is counted in it.
RUN install-php-extensions apcu && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY . .
COPY --from=packages /app/vendor vendor
COPY --from=assets /app/public/build public/build
COPY docker/Caddyfile /etc/frankenphp/Caddyfile
RUN php artisan package:discover && chown -R www-data:www-data storage bootstrap/cache && mkdir -p /data

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    LOG_LEVEL=warning \
    CACHE_LIMITER=apc \
    SCRT_BEHIND_PLATFORM=true \
    DB_DATABASE=/data/database.sqlite

# No USER line: a volume is often mounted as root's. The start script hands it to www-data and
# then continues as that user.
HEALTHCHECK CMD curl --fail --silent --output /dev/null "http://localhost:${PORT:-8080}/" || exit 1
CMD ["bash", "docker/start.sh"]
