import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { DemandeCongeRequest, DemandeCongeResponse, ValidationRequest, ValidationResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai créé ce service HTTP Angular dédié pour gérer toutes les interactions avec l'API REST des demandes de congé.
 * Je gère les états de chargement, les erreurs et le stockage réactif des demandes via Signals.
 */
@Injectable({
  providedIn: 'root'
})
export class DemandeCongeService {
  // J'injecte mes dépendances HTTP et de notifications
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  
  // Je définis l'URL de l'API backend pour les demandes de congé
  private readonly API_URL = 'http://localhost:8087/api/demandes-conge';

  // Je gère la réactivité des listes et des états de chargement/erreur via des Signals Angular
  demandes = signal<DemandeCongeResponse[]>([]);
  allDemandes = signal<DemandeCongeResponse[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Je liste toutes les demandes de congé pour le planning collaboratif ou la vue administrateur
  listerToutes(): Observable<DemandeCongeResponse[]> {
    this.loading.set(true);
    this.errorMessage.set(null);

    return this.http.get<DemandeCongeResponse[]>(this.API_URL).pipe(
      tap(data => {
        this.allDemandes.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors du chargement des demandes de congé.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je récupère la liste des demandes spécifiques d'un employé pour son espace personnel
  listerParEmploye(employeId: number): Observable<DemandeCongeResponse[]> {
    this.loading.set(true);
    this.errorMessage.set(null);

    return this.http.get<DemandeCongeResponse[]>(`${this.API_URL}/employe/${employeId}`).pipe(
      tap(data => {
        this.demandes.set(data);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors du chargement de vos demandes.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je crée une nouvelle demande de congé
  creer(request: DemandeCongeRequest): Observable<DemandeCongeResponse> {
    this.loading.set(true);

    return this.http.post<DemandeCongeResponse>(this.API_URL, request).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Votre demande de congé a été enregistrée avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la création de la demande.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je téléverse un justificatif (PDF ou Image) rattaché à une demande de congé
  uploadJustificatif(demandeId: number, file: File): Observable<DemandeCongeResponse> {
    this.loading.set(true);
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<DemandeCongeResponse>(`${this.API_URL}/${demandeId}/justificatif`, formData).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('Justificatif téléversé avec succès.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Échec du téléversement du justificatif.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je télécharge le justificatif binaire sous forme de Blob
  downloadJustificatif(demandeId: number): Observable<Blob> {
    return this.http.get(`${this.API_URL}/${demandeId}/justificatif`, { responseType: 'blob' });
  }

  // J'annule une demande de congé en attente
  annuler(id: number): Observable<void> {
    this.loading.set(true);

    return this.http.put<void>(`${this.API_URL}/${id}/annuler`, {}).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success('La demande de congé a été annulée.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de l\'annulation de la demande.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je valide ou refuse une demande de congé avec un commentaire en effectuant un appel POST vers /api/validations
  validerAvecCommentaire(demandeId: number, managerId: number, decision: 'APPROUVEE' | 'REFUSEE', commentaire?: string): Observable<ValidationResponse> {
    this.loading.set(true);
    const body: ValidationRequest = {
      demandeId,
      managerId,
      decision,
      commentaire
    };

    return this.http.post<ValidationResponse>('http://localhost:8087/api/validations', body).pipe(
      tap(() => {
        this.loading.set(false);
        this.notification.success(decision === 'APPROUVEE' ? 'Demande de congé approuvée.' : 'Demande de congé refusée.');
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors du traitement de la validation.';
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }
}
