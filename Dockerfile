FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
ARG VITE_SITE_URL=https://oxtunity.com
ENV VITE_SITE_URL=${VITE_SITE_URL}
ARG VITE_ONBOARDING_ENABLED=false
ENV VITE_ONBOARDING_ENABLED=${VITE_ONBOARDING_ENABLED}
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-security-headers.inc /etc/nginx/conf.d/security-headers.inc
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
