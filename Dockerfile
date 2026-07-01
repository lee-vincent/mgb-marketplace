# =====================================================================
# Mass General Brigham — Research Digital Marketplace
# Production image: static site served by nginx (unprivileged)
# =====================================================================
FROM nginxinc/nginx-unprivileged:1.27-alpine

# Metadata
LABEL org.opencontainers.image.title="MGB Research Digital Marketplace" \
      org.opencontainers.image.description="Static marketplace site for Mass General Brigham Research Computing" \
      org.opencontainers.image.vendor="Mass General Brigham"

# Server config
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Static assets
COPY public/ /usr/share/nginx/html/

# The unprivileged image already runs as uid 101 (nginx) and exposes 8080
EXPOSE 8080

# Container-level health check hitting the /healthz endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --spider http://127.0.0.1:8080/healthz || exit 1
