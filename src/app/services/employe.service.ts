import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { EmployeRequest, EmployeResponse, UserRequest, UserResponse, UserCreateResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai développé ce service HTTP pour orchestrer la gestion des employés et des comptes utilisateurs associés.
 * Je m'assure de respecter l'étanchéité des types (DTOs) et d'informer l'utilisateur des succès et erreurs.
 */
@Injectable({
  providedIn: 'root'
})
export class EmployeService {
  // J'injecte le client HTTP et le service de notification
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  
  // Je définis les URLs d'accès à l'API backend
  private readonly API_URL = 'http://localhost:8087/api/employes';
  private readonly USERS_API_URL = 'http://localhost:8087/api/utilisateurs';

  // Je gère la réactivité des listes et des états d'exécution
  employes = signal<UserResponse[]>([]);
  allDetailedEmployes = signal<EmployeResponse[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Je liste tous les comptes utilisateurs inscrits (pour le choix des accès)
  listerTous(): Observable<UserResponse[]> {
    this.loading.set(true);

    return this.http.get<UserResponse[]>(this.USERS_API_URL).pipe(
      tap(data => {
        this.employes.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la récupération des utilisateurs.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je liste la totalité des profils d'employés avec leurs départements et managers
  listerTousEmployes(): Observable<EmployeResponse[]> {
    this.loading.set(true);

    return this.http.get<EmployeResponse[]>(this.API_URL).pipe(
      tap(data => {
        this.allDetailedEmployes.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors du chargement des employés.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je liste les employés placés sous la responsabilité d'un manager
  listerParManager(managerId: number): Observable<EmployeResponse[]> {
    return this.http.get<EmployeResponse[]>(`${this.API_URL}/manager/${managerId}`);
  }

  // Je consulte le profil d'un employé spécifique par son ID
  getById(id: number): Observable<EmployeResponse> {
    return this.http.get<EmployeResponse>(`${this.API_URL}/${id}`);
  }

  // Je crée un compte utilisateur préalable (identifiants de connexion)
  creerUtilisateur(request: UserRequest): Observable<UserCreateResponse> {
    return this.http.post<UserCreateResponse>(this.USERS_API_URL, request);
  }

  // Je crée la fiche professionnelle complète d'un employé
  creerEmploye(request: EmployeRequest): Observable<EmployeResponse> {
    this.loading.set(true);

    return this.http.post<EmployeResponse>(this.API_URL, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Profil collaborateur créé avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la création du profil collaborateur.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je mets à jour la fiche d'un employé
  modifier(id: number, request: EmployeRequest): Observable<EmployeResponse> {
    this.loading.set(true);

    return this.http.put<EmployeResponse>(`${this.API_URL}/${id}`, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Profil collaborateur mis à jour.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la mise à jour du collaborateur.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je supprime un employé du système
  supprimer(id: number): Observable<void> {
    this.loading.set(true);

    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.warning('Collaborateur retiré.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la suppression du collaborateur.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je désactive le compte utilisateur d'un employé sans effacer ses données
  desactiverUtilisateur(id: number): Observable<void> {
    return this.http.put<void>(`${this.USERS_API_URL}/${id}/desactiver`, {}).pipe(
      tap(() => {
        this.notification.success('Statut de l\'utilisateur modifié.');
      })
    );
  }
}
