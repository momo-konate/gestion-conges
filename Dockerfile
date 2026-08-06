# Étape 1 : Build de l'application Angular
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build -- --configuration production

# Étape 2 : Configuration du serveur Nginx
FROM nginx:alpine

# Nettoyage de la page par défaut de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copie de la configuration Nginx sur mesure
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copie des fichiers Angular générés vers Nginx
COPY --from=build /app/dist/gestion-conges/browser /usr/share/nginx/html

EXPOSE 8082


# 5. Lancer Nginx automatiquement

CMD ["nginx", "-g", "daemon off;"]