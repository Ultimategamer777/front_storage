FROM node:22-alpine AS build
WORKDIR /app
COPY package.json .npmrc ./
RUN npm install
COPY . .
ARG VITE_AMBIENTE=prod
ARG VITE_COMPANY_NAME=storage
ARG VITE_PUBLIC_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/spa /usr/share/nginx/html
