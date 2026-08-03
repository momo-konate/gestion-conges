import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { DepartementRequest, DepartementResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai créé ce service HTTP Angular dédié pour gérer la communication avec l'API REST des départements.
 * Il assure le typage strict des requêtes et réponses (DTOs) ainsi que la notification et la réactivité des états.
 */
@Injectable({
  providedIn: 'root'
})
export class DepartementService {
  // J'injecte mes services HTTP et de notification
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  
  // Je spécifie le point de terminaison de l'API des départements
  private readonly API_URL = 'http://localhost:8087/api/departements';

  // Je gère la liste réactive et l'état de chargement
  departements = signal<DepartementResponse[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Je liste tous les départements de l'entreprise
  listerTous(): Observable<DepartementResponse[]> {
    this.loading.set(true);
    this.errorMessage.set(null);

    return this.http.get<DepartementResponse[]>(this.API_URL).pipe(
      tap(data => {
        this.departements.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors du chargement des départements.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je recherche un département par son identifiant unique
  getById(id: number): Observable<DepartementResponse> {
    return this.http.get<DepartementResponse>(`${this.API_URL}/${id}`);
  }

  // Je crée un nouveau département
  creer(request: DepartementRequest): Observable<DepartementResponse> {
    this.loading.set(true);

    return this.http.post<DepartementResponse>(this.API_URL, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Département créé avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la création du département.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je modifie un département existant
  modifier(id: number, request: DepartementRequest): Observable<DepartementResponse> {
    this.loading.set(true);

    return this.http.put<DepartementResponse>(`${this.API_URL}/${id}`, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Département mis à jour avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la modification du département.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je supprime un département par son ID
  supprimer(id: number): Observable<void> {
    this.loading.set(true);

    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Département supprimé.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la suppression du département.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }
}
