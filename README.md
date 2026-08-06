# Gestion des Conges

## Description du projet
Application web de gestion des demandes de congés pour les employés et managers. Elle permet la soumission, le suivi, la validation et l'administration des demandes de congés, des soldes et des départements.

## Technologies utilisées
- Frontend : Angular 19, TypeScript, Vitest, Nginx
- Backend : Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA, H2 Database
- CI/CD & Conteneurisation : Jenkins, Docker, Git

## Prérequis
- Node.js (v20 ou supérieur) et npm
- Java JDK 17
- Maven 3.8+
- Docker Desktop
- Jenkins avec exécuteur configuré

## Comment lancer l'application

### Lancer le Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
L'API backend est accessible sur http://localhost:8087.

### Lancer le Frontend (Angular)
```bash
npm install
npm start
```
L'application frontend est accessible sur http://localhost:4200.

## Comment construire l'image Docker

### Construire l'image Frontend
```bash
docker build -t mon-app-frontend:latest -f ./Dockerfile .
```

### Construire l'image Backend
```bash
cd backend
./mvnw package -DskipTests
docker build -t mon-app-backend:latest -f ./Dockerfile .
```

### Exécuter via Docker Compose
```bash
docker-compose up --build
```

## Comment exécuter le pipeline Jenkins
1. Ouvrir Jenkins sur http://localhost:8080.
2. Créer ou sélectionner le job de type Pipeline `gestion-conges`.
3. Configurer le dépôt Git avec l'URL du projet et cibler la branche `ci/cd-&-Docker-branch`.
4. Spécifier le chemin du fichier de pipeline : `Jenkinsfile`.
5. Clic sur Lancer le build (Build Now).
