FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./

#Dependencias
RUN npm install
#Angular
RUN npm install -g @angular/cli

COPY . .

#Construir
RUN ng build --configuration=production

FROM nginx:alpine

COPY --from=build /app/dist /tmp/dist
COPY nginx.conf /etc/nginx/conf.d/default.conf

RUN echo '#!/bin/sh' > /docker-entrypoint.d/99-move-files.sh && \
    echo 'if [ -d "/tmp/dist/*/browser" ]; then cp -r /tmp/dist/*/browser/* /usr/share/nginx/html; else cp -r /tmp/dist/*/* /usr/share/nginx/html; fi' >> /docker-entrypoint.d/99-move-files.sh && \
    chmod +x /docker-entrypoint.d/99-move-files.sh
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]