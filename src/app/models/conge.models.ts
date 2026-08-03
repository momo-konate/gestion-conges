/**
 * J'ai défini ici les interfaces TypeScript correspondant exactement aux DTOs exposés par l'API REST Spring Boot.
 * Cela garantit un typage strict et une étanchéité parfaite entre la couche frontend et le modèle de données de la base.
 */

// Interfaces Utilisateur & Auth
export interface UserRequest {
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  telephone?: string;
  role: 'EMPLOYE' | 'ADMIN';
}

export interface UserResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  actif: boolean;
  role: 'EMPLOYE' | 'ADMIN';
  employeId?: number;
}

export interface UserCreateResponse {
  utilisateur: UserResponse;
  token: string;
}

// Alias de rétrocompatibilité pour les composants existants
export type Request = UserRequest;
export type Response = UserResponse;
export type CreateResponse = UserCreateResponse;

export interface AuthRequest {
  email: string;
  motDePasse: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  role: string;
  id: number;
  prenom: string;
  nom: string;
  employeId?: number;
}

// Interfaces Employé
export interface EmployeRequest {
  poste: string;
  sexe: string;
  dateNaissance: string; // YYYY-MM-DD
  dateEmbauche: string;  // YYYY-MM-DD
  utilisateurId: number;
  departementId: number;
  managerId?: number;
}

export interface EmployeResponse {
  id: number;
  poste: string;
  sexe: string;
  dateNaissance: string;
  dateEmbauche: string;
  utilisateurId: number;
  nomComplet: string;
  departementId: number;
  departementNom: string;
  managerId?: number;
  managerNomComplet?: string;
}

// Interfaces Département
export interface DepartementRequest {
  nom: string;
  description?: string;
}

export interface DepartementResponse {
  id: number;
  nom: string;
  description?: string;
}

// Interfaces Type de Congé
export interface TypeCongeRequest {
  libelle: string;
  nombreJours: number;
  description?: string;
}

export interface TypeCongeResponse {
  id: number;
  libelle: string;
  nom?: string;
  nombreJours: number;
  description?: string;
}

// Interfaces Solde de Congé
export interface SoldeCongeRequest {
  annee: number;
  joursAcquis: number;
  employeId: number;
}

export interface SoldeCongeResponse {
  id: number;
  annee: number;
  joursAcquis: number;
  joursUtilises: number;
  joursRestants: number;
  employeId: number;
}

// Interfaces Demande de Congé
export interface DemandeCongeRequest {
  employeId: number;
  typeId: number;
  dateDebut: string; // YYYY-MM-DD
  dateFin: string;   // YYYY-MM-DD
  motif: string;
}

export interface DemandeCongeResponse {
  id: number;
  dateDemande: string; // YYYY-MM-DD
  dateDebut: string;   // YYYY-MM-DD
  dateFin: string;     // YYYY-MM-DD
  nombreJours: number;
  motif: string;
  statut: 'EN_ATTENTE' | 'APPROUVEE' | 'REFUSEE' | 'ANNULEE';
  employeId: number;
  employeNomComplet: string;
  typeId: number;
  typeLibelle: string;
  commentaireValidation?: string;
  validationManagerNom?: string;
  justificatifNom?: string;
  justificatifType?: string;
}

// Interfaces Validation
export interface ValidationRequest {
  demandeId: number;
  managerId: number;
  decision: 'APPROUVEE' | 'REFUSEE';
  commentaire?: string;
}

export interface ValidationResponse {
  id: number;
  decision: 'APPROUVEE' | 'REFUSEE';
  commentaire?: string;
  dateValidation: string;
  demandeId: number;
  managerId: number;
  managerNomComplet: string;
}
