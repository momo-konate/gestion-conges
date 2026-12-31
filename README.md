<img width="1366" height="588" alt="image" src="https://github.com/user-attachments/assets/7d50e9e1-b584-491a-982a-9096e16802c3" /># Gestion des Conges

<<<<<<< HEAD
Ce projet a été généré avec [Angular CLI](https://github.com/angular/angular-cli) version 21.2.19.

## Serveur de développement

Pour démarrer un serveur de développement local, exécutez :
=======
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
>>>>>>> feature/ci-cd-docker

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

<<<<<<< HEAD
Une fois le serveur lancé, ouvrez votre navigateur et accédez à `http://localhost:4200/`. L'application se rechargera automatiquement à chaque modification des fichiers source.

## Génération de code

Angular CLI dispose d'outils puissants de génération de code. Pour générer un nouveau composant, exécutez :

```bash
ng generate component nom-du-composant
```

Pour voir la liste complète des schématiques disponibles (comme les `components`, `directives` ou `pipes`), exécutez :

=======
### Construire l'image Backend
```bash
cd backend
./mvnw package -DskipTests
docker build -t mon-app-backend:latest -f ./Dockerfile .
```

### Exécuter via Docker Compose
>>>>>>> feature/ci-cd-docker
```bash
docker-compose up --build
```

<<<<<<< HEAD
## Compilation

Pour compiler le projet, exécutez :

```bash
ng build
```

Cette commande compile votre projet et stocke les artefacts de build dans le répertoire `dist/`. Par défaut, le build de production optimise votre application pour la performance et la rapidité.

## Exécution des tests unitaires

Pour exécuter les tests unitaires avec le runner de tests [Vitest](https://vitest.dev/), utilisez la commande suivante :

```bash
ng test
```

## Exécution des tests end-to-end (e2e)

Pour les tests de bout en bout (e2e), exécutez :

```bash
ng e2e
```

Angular CLI ne fournit pas de framework de test e2e par défaut. Vous pouvez choisir celui qui correspond le mieux à vos besoins.

## Ressources supplémentaires

Pour plus d'informations sur l'utilisation d'Angular CLI, y compris une référence détaillée des commandes, consultez la page [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).
=======
## Comment exécuter le pipeline Jenkins
1. Ouvrir Jenkins sur http://localhost:8080.
2. Créer ou sélectionner le job de type Pipeline `TimeOff`.
3. Configurer le dépôt Git avec l'URL du projet et cibler la branche `ci/cd-&-Docker-branch`.
4. Spécifier le chemin du fichier de pipeline : `Jenkinsfile`.
5. Clic sur Lancer le build (Build Now).
>>>>>>> feature/ci-cd-docker
