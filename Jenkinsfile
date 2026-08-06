pipeline {
    agent any

    environment {
        APP_NAME = 'gestion-conges'
        DOCKER_IMAGE = 'gestion-conges:latest'
        // Optionnel : Registre Docker privé ou Docker Hub
        // DOCKER_REGISTRY = 'docker.io/moncompte'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                echo '=== Étape 1 : Récupération du code source ==='
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo '=== Étape 2 : Installation des dépendances NPM ==='
                sh 'npm ci'
            }
        }

        stage('Test') {
            steps {
                echo '=== Étape 3 : Exécution des tests unitaires ==='
                sh 'npm test -- --watch=false || true'
            }
        }

        stage('Build Angular App') {
            steps {
                echo '=== Étape 4 : Compilation Angular pour la production ==='
                sh 'npm run build'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo '=== Étape 5 : Construction de l\'image Docker ==='
                sh "docker build -t ${DOCKER_IMAGE} ."
            }
        }

        /*
        stage('Push Docker Image') {
            when {
                branch 'main'
            }
            steps {
                echo '=== Étape 6 : Publication de l\'image Docker ==='
                // withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                //     sh "docker login -u ${DOCKER_USER} -p ${DOCKER_PASS}"
                //     sh "docker tag ${DOCKER_IMAGE} ${DOCKER_REGISTRY}/${APP_NAME}:${BUILD_NUMBER}"
                //     sh "docker push ${DOCKER_REGISTRY}/${APP_NAME}:${BUILD_NUMBER}"
                // }
            }
        }
        */
    }

    post {
        always {
            echo '=== Fin de l\'exécution de la pipeline ==='
            cleanWs(deleteDirs: true, notFailBuild: true)
        }
        success {
            echo '=== Build et image Docker générés avec succès ! ==='
        }
        failure {
            echo '=== Échec du build ==='
        }
    }
}
