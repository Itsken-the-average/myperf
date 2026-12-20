# MyPerf: build the React (Vite) app, then serve the built files with Nginx.
# Template A from the CCC 181 Week 17 handout.

# Stage 1: build the app
FROM node:22-alpine AS build
WORKDIR /app
# Copy only the dependency files first so Docker can reuse this layer (fast rebuilds)
COPY package*.json ./
RUN npm ci
# Copy the rest of the source code (.dockerignore skips node_modules, dist, .git, .env)
COPY . .
RUN npm run build

# Stage 2: serve the built files
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
