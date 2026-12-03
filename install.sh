#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${DOMAIN:-comission.kkdes.co.ke}"
APP_PORT="${APP_PORT:-52124}"
HTTPS_ALT_PORT="${HTTPS_ALT_PORT:-52142}"
CERTBOT_EMAIL="${CERTBOT_EMAIL:-support@commissionportal.local}"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "============================================================"
echo " Commission Portal — VPS Installer"
echo " Domain:       ${DOMAIN}"
echo " App Port:     127.0.0.1:${APP_PORT}"
echo " Alt SSL Port: ${HTTPS_ALT_PORT}"
echo "============================================================"

if [[ $EUID -ne 0 ]]; then
  echo "Please run as root (e.g., sudo bash install.sh)"
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl git ca-certificates gnupg lsb-release openssl apache2 certbot python3-certbot-apache

# 1. Install Docker & Compose plugin if missing
if ! command -v docker >/dev/null 2>&1; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
fi

if ! docker compose version >/dev/null 2>&1; then
  apt-get install -y docker-compose-plugin
fi

# 2. Generate .env if not present
cd "${APP_DIR}"
if [[ ! -f .env ]]; then
  echo "Generating production .env..."
  PG_PASS="$(openssl rand -hex 16)"
  S3_SECRET="$(openssl rand -hex 16)"
  AUTH_SEC="$(openssl rand -hex 32)"

  cat > .env <<EOF
POSTGRES_USER=commission
POSTGRES_PASSWORD=${PG_PASS}
POSTGRES_DB=commission_portal
DATABASE_URL=postgresql://commission:${PG_PASS}@postgres:5432/commission_portal?schema=public

REDIS_URL=redis://redis:6379

S3_ENDPOINT=http://minio:9000
S3_REGION=us-east-1
S3_BUCKET=commission-portal
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=${S3_SECRET}
S3_FORCE_PATH_STYLE=true

AUTH_SECRET=${AUTH_SEC}
NEXTAUTH_URL=https://${DOMAIN}
AUTH_TRUST_HOST=true

APP_PORT=${APP_PORT}
NEXT_PUBLIC_APP_NAME="Commission Portal"
SUPPORT_EMAIL="support@commissionportal.local"
EOF
fi

# 3. Build and start Docker stack
echo "Building and starting Commission Portal containers..."
docker compose build --no-cache
docker compose up -d
docker image prune -f

echo "Waiting for Commission Portal healthcheck on 127.0.0.1:${APP_PORT}..."
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${APP_PORT}/api/health" >/dev/null 2>&1; then
    echo "Application is healthy!"
    break
  fi
  sleep 3
done

# 4. Configure Apache & SSL
echo "Enabling Apache modules..."
a2enmod proxy proxy_http proxy_wstunnel ssl headers rewrite

if ! grep -q "Listen ${HTTPS_ALT_PORT}" /etc/apache2/ports.conf; then
  echo "Listen ${HTTPS_ALT_PORT}" >> /etc/apache2/ports.conf
fi

# Step 4a: Bootstrap HTTP VirtualHost so Certbot can validate domain
cat > "/etc/apache2/sites-available/${DOMAIN}.conf" <<EOF
<VirtualHost *:80>
    ServerName ${DOMAIN}
    ProxyPreserveHost On
    ProxyRequests Off
    RequestHeader set X-Forwarded-Proto "http"
    ProxyPass / http://127.0.0.1:${APP_PORT}/
    ProxyPassReverse / http://127.0.0.1:${APP_PORT}/
    ErrorLog \${APACHE_LOG_DIR}/commission-portal-error.log
    CustomLog \${APACHE_LOG_DIR}/commission-portal-access.log combined
</VirtualHost>
EOF

a2ensite "${DOMAIN}.conf"
a2dissite 000-default.conf >/dev/null 2>&1 || true
apache2ctl configtest
systemctl reload apache2

# Step 4b: Obtain Let's Encrypt SSL Certificate
echo "Requesting Let's Encrypt SSL certificate for ${DOMAIN}..."
certbot --apache -d "${DOMAIN}" \
  --non-interactive \
  --agree-tos \
  --email "${CERTBOT_EMAIL}" \
  --redirect || echo "Certbot warning: verify DNS A record points to this VPS IP."

# Step 4c: Add SSL VirtualHost on port 443 and port 52142 if cert exists
CERT_DIR="/etc/letsencrypt/live/${DOMAIN}"
if [[ -f "${CERT_DIR}/fullchain.pem" ]]; then
  cat > "/etc/apache2/sites-available/${DOMAIN}.conf" <<EOF
<VirtualHost *:80>
    ServerName ${DOMAIN}
    RewriteEngine On
    RewriteCond %{HTTPS} !=on
    RewriteRule ^/?(.*) https://%{SERVER_NAME}/\$1 [R=301,L]
</VirtualHost>

<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${DOMAIN}
    ProxyPreserveHost On
    ProxyRequests Off
    RequestHeader set X-Forwarded-Proto "https"
    RequestHeader set X-Forwarded-Port "443"
    ProxyPass / http://127.0.0.1:${APP_PORT}/
    ProxyPassReverse / http://127.0.0.1:${APP_PORT}/
    SSLEngine on
    SSLCertificateFile ${CERT_DIR}/fullchain.pem
    SSLCertificateKeyFile ${CERT_DIR}/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
    ErrorLog \${APACHE_LOG_DIR}/commission-portal-error.log
    CustomLog \${APACHE_LOG_DIR}/commission-portal-access.log combined
</VirtualHost>

<VirtualHost *:${HTTPS_ALT_PORT}>
    ServerName ${DOMAIN}
    ProxyPreserveHost On
    ProxyRequests Off
    RequestHeader set X-Forwarded-Proto "https"
    RequestHeader set X-Forwarded-Port "${HTTPS_ALT_PORT}"
    ProxyPass / http://127.0.0.1:${APP_PORT}/
    ProxyPassReverse / http://127.0.0.1:${APP_PORT}/
    SSLEngine on
    SSLCertificateFile ${CERT_DIR}/fullchain.pem
    SSLCertificateKeyFile ${CERT_DIR}/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
    ErrorLog \${APACHE_LOG_DIR}/commission-portal-${HTTPS_ALT_PORT}-error.log
    CustomLog \${APACHE_LOG_DIR}/commission-portal-${HTTPS_ALT_PORT}-access.log combined
</VirtualHost>
</IfModule>
EOF
  apache2ctl configtest
  systemctl reload apache2
fi

# 5. Open UFW firewall ports if UFW is active
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw allow "${HTTPS_ALT_PORT}/tcp"
fi

echo "============================================================"
echo " Deployment Complete!"
echo " HTTPS URL:     https://${DOMAIN}"
echo " Alt SSL URL:   https://${DOMAIN}:${HTTPS_ALT_PORT}"
echo " Local Backend: http://127.0.0.1:${APP_PORT}/api/health"
echo "============================================================"
