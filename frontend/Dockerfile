FROM python:3.13-alpine AS art
WORKDIR /build
RUN pip install --no-cache-dir Pillow==11.3.0
COPY assets/ assets/
COPY scripts/prepare-art.py scripts/
RUN python scripts/prepare-art.py

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY frontend/index.html frontend/style.css frontend/*.js /usr/share/nginx/html/
COPY --from=art /build/frontend/assets/generated /usr/share/nginx/html/assets/generated
EXPOSE 8080
