import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthRequest, AuthResponse, UserResponse } from '../models/conge.models';
import { NotificationService } from './notification.service';

/**
 * J'ai conçu ce service d'authentification pour gérer la session utilisateur, les jetons JWT,
 * et la persistance dans le localStorage. Il gère également les états réactifs via Angular Signals.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // J'injecte le client HTTP d'Angular et mon service de notification
  private http = inject(HttpClient);
  private notification = inject(NotificationService);
  
  // Je définis l'URL de base pour les appels d'authentification REST
  private readonly API_URL = 'http://localhost:8087/api';
  
  // Je gère l'état global de la session et des erreurs via des Signals
  currentUser = signal<UserResponse | null>(null);
  token = signal<string | null>(null);
  activeTab = signal<string>('personal');
  loading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  
  // Je calcule de manière réactive si l'utilisateur est connecté et son rôle actuel
  isLoggedIn = computed(() => this.currentUser() !== null);
  userRole = computed(() => this.currentUser()?.role || null);

  // Méthode d'accès d'aide pour les Guards d'authentification
  getUserRole(): string | null {
    return this.userRole();
  }

  constructor() {
    // J'initialise la session au chargement du service depuis le stockage local
    this.loadSession();
  }

  // Je restaure la session enregistrée dans le localStorage au démarrage
  private loadSession(): void {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('currentUser');
    if (savedToken && savedUser) {
      try {
        const userObj: UserResponse = JSON.parse(savedUser);
        this.token.set(savedToken);
        this.currentUser.set(userObj);
        this.activeTab.set(userObj.role === 'ADMIN' ? 'validation' : 'personal');
      } catch (e) {
        this.clearSession();
      }
    }
  }

  // Je réalise la connexion auprès de l'API backend avec gestion des états de chargement et d'erreur
  login(credentials: { email: string; motDePasse: string }): Observable<AuthResponse> {
    this.loading.set(true);
    this.errorMessage.set(null);

    const body: AuthRequest = {
      email: credentials.email,
      motDePasse: credentials.motDePasse
    };

    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, body).pipe(
      tap(response => {
        if (!response || !response.token) {
          throw new Error('Jeton JWT manquant dans la réponse d\'authentification.');
        }

        // Je reconstruis le profil utilisateur pour l'état réactif de mon application
        const userProfile: UserResponse = {
          id: response.id,
          nom: response.nom,
          prenom: response.prenom,
          email: response.email,
          actif: true,
          role: response.role as 'ADMIN' | 'EMPLOYE',
          employeId: response.employeId
        };

        // Je sauvegarde le jeton et le profil dans le localStorage et les Signals
        localStorage.setItem('token', response.token);
        localStorage.setItem('currentUser', JSON.stringify(userProfile));

        this.token.set(response.token);
        this.currentUser.set(userProfile);
        this.activeTab.set(userProfile.role === 'ADMIN' ? 'validation' : 'personal');
        this.loading.set(false);
        this.notification.success(`Bienvenue, ${userProfile.prenom} !`);
      }),
      catchError(err => {
        this.loading.set(false);
        const msg = err.error?.erreur || err.message || 'Erreur lors de la connexion.';
        this.errorMessage.set(msg);
        this.notification.error(msg);
        return throwError(() => err);
      })
    );
  }

  // Je réinitialise la session et j'efface les données locales lors de la déconnexion
  logout(): void {
    this.clearSession();
    this.notification.info('Vous êtes déconnecté.');
  }

  // Je nettoie le stockage local et réinitialise les Signals
  private clearSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.token.set(null);
    this.currentUser.set(null);
    this.activeTab.set('personal');
    this.errorMessage.set(null);
  }
}
