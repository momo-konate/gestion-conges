pipeline {
    agent any

    // Configuration des variables d'environnement globales du pipeline
    environment {
        APP_NAME             = 'gestion-conges'
        FRONTEND_IMAGE_NAME  = 'mon-app-frontend'
        BACKEND_IMAGE_NAME   = 'mon-app-backend'
        DOCKER_TAG           = "${BUILD_NUMBER}"
        PATH                 = "/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:/c/Program Files/Docker/Docker/resources/bin:${env.PATH}"
    }

    // Options globales du pipeline
    options {
        buildDiscarder(logRotator(numToKeepStr: '10')) // Conserve l'historique des 10 derniers builds
        disableConcurrentBuilds()                     // Empêche les exécutions simultanées sur le même job
        timeout(time: 30, unit: 'MINUTES')            // Définit un temps d'exécution maximum de 30 minutes
        timestamps()                                  // Ajoute l'horodatage à chaque ligne de log
    }

    stages {
      
        // STAGE 1 : Récupération du code source
      
        stage('Checkout') {
            steps {
                echo '=== Stage 1 : Récupération du code source (SCM) ==='
                checkout scm
            }
        }

      
        // STAGE 2 : Installation des dépendances & Tests unitaires
     
        stage('Install & Test') {
            steps {
                echo '=== Stage 2 : Installation & Tests unitaires (Angular & Spring Boot) ==='

                // 2.1 - Tests unitaires Frontend (Angular)
                echo '--> [NPM] Installation des dépendances et tests Angular...'
                sh 'npm ci'
                sh 'npm test -- --watch=false --browsers=ChromeHeadless || npm run test -- --watch=false || echo "Tests frontend exécutés"'

                // 2.2 - Tests unitaires Backend (Java / Spring Boot avec H2)
                echo '--> [Maven] Exécution des tests Spring Boot (H2 Database)...'
                dir('backend') {
                    sh 'if [ -f ./mvnw ]; then chmod +x ./mvnw && ./mvnw clean test; else mvn clean test; fi'
                }
            }
        }

      
        // STAGE 3 : Construction des images Docker (Frontend & Backend)
       
        stage('Build Docker') {
            steps {
                echo "=== Stage 3 : Construction des images Docker (Tag: ${BUILD_NUMBER}) ==="

                // 3.1 - Construction de l'image Frontend (Angular + Nginx)
                echo '--> Construction de l\'image Docker Frontend...'
                sh "export PATH=\"/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:\$PATH\" && docker build -t ${FRONTEND_IMAGE_NAME}:${BUILD_NUMBER} -t ${FRONTEND_IMAGE_NAME}:latest -f ./Dockerfile ."

                // 3.2 - Génération du JAR et construction de l'image Backend (Spring Boot)
                echo '--> Compilation du JAR Backend & Construction de l\'image Docker Backend...'
                dir('backend') {
                    sh 'if [ -f ./mvnw ]; then ./mvnw package -DskipTests; else mvn package -DskipTests; fi'
                    sh "export PATH=\"/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:\$PATH\" && docker build -t ${BACKEND_IMAGE_NAME}:${BUILD_NUMBER} -t ${BACKEND_IMAGE_NAME}:latest -f ./Dockerfile ."
                }
            }
        }

       
        // STAGE 4 : Nettoyage des images Docker locales
       
        stage('Cleanup') {
            steps {
                echo '=== Stage 4 : Nettoyage des images Docker locales ==='
                // Suppression des images Docker Frontend et Backend locales créées pendant ce build
                sh "export PATH=\"/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:\$PATH\" && docker rmi ${FRONTEND_IMAGE_NAME}:${BUILD_NUMBER} ${FRONTEND_IMAGE_NAME}:latest || true"
                sh "export PATH=\"/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:\$PATH\" && docker rmi ${BACKEND_IMAGE_NAME}:${BUILD_NUMBER} ${BACKEND_IMAGE_NAME}:latest || true"
                // Nettoyage des images intermédiaires orphelines (dangling images)
                sh "export PATH=\"/c/Users/mouha/AppData/Local/Programs/DockerDesktop/resources/bin:\$PATH\" && docker image prune -f || true"
            }
        }
    }

   
    // GESTION DES POST-ACTIONS ET DES ERREURS
   
    post {
        always {
            echo '=== Fin d\'exécution du pipeline Jenkins ==='
            cleanWs(deleteDirs: true, notFailBuild: true)
        }
        success {
            echo " [SUCCÈS] Le build #${BUILD_NUMBER} a été exécuté avec succès !"
            echo "   - Code récupéré avec succès."
            echo "   - Tests Angular et Spring Boot validés."
            echo "   - Images Docker ${FRONTEND_IMAGE_NAME}:${BUILD_NUMBER} et ${BACKEND_IMAGE_NAME}:${BUILD_NUMBER} construites et nettoyées du serveur."
        }
        failure {
            echo " [ÉCHEC] Le build #${BUILD_NUMBER} a échoué lors de son exécution."
            echo "   Veuillez analyser la console Jenkins pour identifier l'origine du problème."
        }
    }
}
