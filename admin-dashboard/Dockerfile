FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

FROM nginx:alpine
COPY --from=builder /app/src /usr/share/nginx/html
EXPOSE 3001
CMD ["nginx", "-g", "daemon off;"]
