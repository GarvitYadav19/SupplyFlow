# Stage 1: Build static assets
FROM node:20-slim AS builder

WORKDIR /workspace

COPY package.json ./
RUN npm install

COPY . .

# Accept build arguments to compile Vite assets correctly
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Build assets
RUN npm run build

# Stage 2: Serve compiled assets with Nginx
FROM nginx:alpine

# Custom Nginx configuration to support SPA routing (fallback to index.html)
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

COPY --from=builder /workspace/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
