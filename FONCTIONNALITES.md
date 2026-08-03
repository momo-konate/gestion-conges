# Mon Application de Gestion des Congés

J'ai conçu et développé cette application web fullstack pour simplifier, automatiser et centraliser la gestion des demandes de congés au sein de mon entreprise.

---

##  1. Fonctionnalités pour les Collaborateurs

- **Soumission de demandes de congés** :
  - Je peux faire une demande de congé en sélectionnant les dates de début et de fin ainsi que le type de congé (Congé Payé, Maladie, RTT, etc.).
  - Le calcul du nombre de jours ouvrés se fait automatiquement.
  - Je peux joindre un fichier justificatif (certificat médical, attestation au format PDF ou Image).

- **Suivi et historique personnel** :
  - Je consulte l'état de mes demandes en temps réel (*En attente*, *Approuvée*, *Refusée*, *Annulée*).
  - Je peux visualiser le motif de ma demande ainsi que les commentaires laissés par l'administration.
  - Je peux annuler à tout moment une demande qui est encore en attente.
  - Je peux télécharger mon justificatif à tout moment.

- **Consultation des soldes de congés** :
  - J'accède à mon compteur de congés actualisé (jours acquis, jours pris, solde restant).

- **Exportation des données** :
  - Je peux exporter l'historique complet de mes demandes au format **Excel (.xlsx)** en un clic.

---

##  2. Fonctionnalités pour les Administrateurs & RH

- **Validation des demandes de congés** :
  - J'accède à la liste de toutes les demandes en attente de validation.
  - Je peux valider ou refuser une demande en saisissant un commentaire explicatif pour le collaborateur.
  - Je peux consulter et télécharger directement les justificatifs fournis.

- **Gestion des collaborateurs** :
  - Je peux créer un nouveau collaborateur avec ses informations personnelles, son poste, son rôle (*Employé* ou *Admin*) et son département.
  - Je peux activer ou désactiver l'accès d'un collaborateur.
  - Je peux consulter et ajuster manuellement le solde de jours de congé d'un employé.

- **Gestion de l'organisation** :
  - Je peux créer, modifier ou supprimer des départements et leur attribuer un responsable.
  - Je peux gérer les motifs et types de congés avec leurs quotas annuels de jours.

- **Planning visuel & Calendrier** :
  - Je dispose d'un planning interactif pour visualiser les absences et présences de l'équipe sur le mois, avec possibilité de filtrer par département.

- **Exportations et Rapports** :
  - **Exportation PDF** : Je génère un rapport officiel au format PDF des congés validés pour le service de la Paie.
  - **Exportation Excel (.xlsx)** : Je télécharge un fichier Excel complet contenant l'intégralité des demandes enregistrées avec leurs statuts, dates, motifs et commentaires.

---

##  3. Architecture & Technologies Utilisées

- **Frontend** :
  - **Framework** : Angular 21 (v21.2.0 avec Signals et RxJS).  
  - **Design & UI** : TailwindCSS, icônes Lucide.
  - **Génération de documents** : jsPDF (pour les rapports PDF) et SheetJS / xlsx (pour les tableaux Excel).

- **Backend** :
  - **Framework** : Java Spring Boot 3 avec architecture SOLID (Controllers, Services avec Interfaces, Repositories, DTOs).
  - **Sécurité** : Authentification stateless basée sur des jetons JWT.
  - **Base de données** : JPA / Hibernate.
