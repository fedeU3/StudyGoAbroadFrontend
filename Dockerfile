# Imagen del frontend. La misma Dockerfile sirve para los dos ambientes:
# lo único que cambia es VITE_SERVICE_URL, que llega como build arg desde
# fly.development.toml o fly.production.toml.

# Etapa 1: compilación con Vite
FROM node:22.20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite incrusta las variables VITE_* al compilar, así que no se pueden cambiar
# en runtime: cada ambiente necesita su propia imagen.
ARG VITE_SERVICE_URL
RUN test -n "$VITE_SERVICE_URL" || (echo "Falta el build arg VITE_SERVICE_URL" && exit 1)
ENV VITE_SERVICE_URL=$VITE_SERVICE_URL
RUN npm run build

# Etapa 2: nginx sirviendo dist/
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1/health || exit 1
CMD ["nginx", "-g", "daemon off;"]
