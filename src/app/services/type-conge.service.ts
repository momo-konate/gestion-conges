import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { TypeCongeRequest, TypeCongeResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai créé ce service HTTP pour la gestion des catégories et des types de congé (Congés Payés, RTT, Maladie...).
 */
@Injectable({
  providedIn: 'root'
})
export class TypeCongeService {
  // J'injecte les dépendances HTTP et de notification
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  private readonly API_URL = 'http://localhost:8087/api/types-conge';

  // Je gère la liste réactive des types de congé et les états d'exécution
  types = signal<TypeCongeResponse[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Je liste tous les types de congés enregistrés
  listerTous(): Observable<TypeCongeResponse[]> {
    this.loading.set(true);

    return this.http.get<TypeCongeResponse[]>(this.API_URL).pipe(
      tap(data => {
        this.types.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la récupération des types de congé.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je récupère un type de congé par son ID
  getById(id: number): Observable<TypeCongeResponse> {
    return this.http.get<TypeCongeResponse>(`${this.API_URL}/${id}`);
  }

  // Je crée un nouveau type de congé
  creer(request: TypeCongeRequest): Observable<TypeCongeResponse> {
    this.loading.set(true);

    return this.http.post<TypeCongeResponse>(this.API_URL, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Type de congé créé avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la création du type de congé.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je modifie un type de congé existant
  modifier(id: number, request: TypeCongeRequest): Observable<TypeCongeResponse> {
    this.loading.set(true);

    return this.http.put<TypeCongeResponse>(`${this.API_URL}/${id}`, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Type de congé mis à jour.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la modification du type de congé.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je supprime un type de congé
  supprimer(id: number): Observable<void> {
    this.loading.set(true);

    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Type de congé retiré.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la suppression du type de congé.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }
}
