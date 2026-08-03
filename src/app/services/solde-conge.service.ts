import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { SoldeCongeRequest, SoldeCongeResponse } from '../models/conge.models';

/**
 * J'ai conçu ce service HTTP pour la gestion et la consultation des soldes de congé annuels des employés.
 */
@Injectable({
  providedIn: 'root'
})
export class SoldeCongeService {
  // J'injecte le client HTTP d'Angular
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8087/api/soldes-conge';

  // Je gère la liste des soldes et les états asynchrones
  soldes = signal<SoldeCongeResponse[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  // Je récupère le solde de congé d'un employé pour une année précise
  getByEmployeEtAnnee(employeId: number, annee: number): Observable<SoldeCongeResponse> {
    this.loading.set(true);

    return this.http.get<SoldeCongeResponse>(`${this.API_URL}/employe/${employeId}/annee/${annee}`).pipe(
      tap(data => {
        const list = Array.isArray(data) ? data : (data ? [data] : []);
        this.soldes.set(list);
        this.loading.set(false);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || 'Erreur lors de la récupération du solde de congé.';
        this.errorMessage.set(msg);
        return throwError(() => err);
      })
    );
  }

  // Je crée un solde de congé pour un employé
  creer(request: SoldeCongeRequest): Observable<SoldeCongeResponse> {
    return this.http.post<SoldeCongeResponse>(this.API_URL, request);
  }

  // Je modifie un solde de congé existant
  modifier(id: number, request: SoldeCongeRequest): Observable<SoldeCongeResponse> {
    return this.http.put<SoldeCongeResponse>(`${this.API_URL}/${id}`, request);
  }
}
