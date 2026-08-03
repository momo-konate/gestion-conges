import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

/**
 * J'ai configuré cet intercepteur HTTP JWT pour injecter le jeton d'authentification Bearer
 * dans l'en-tête de chaque requête sortante, et pour intercepter les erreurs de session 401.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  // J'injecte le service de routage et je récupère le jeton JWT sauvegardé
  const router = inject(Router);
  const token = localStorage.getItem('token');
  
  let cloned = req;
  if (token) {
    // J'attache le jeton Bearer dans l'en-tête Authorization de la requête
    cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si la réponse d'erreur est un Blob (ex: échec d'un téléchargement), je le journalise proprement
      if (error.error) {
        if (error.error instanceof Blob) {
          error.error.text().then(text => {
            try {
              const parsed = JSON.parse(text);
              console.error('[jwtInterceptor] Message d\'erreur serveur :', parsed.erreur || parsed.message || text);
            } catch (e) {
              console.error('[jwtInterceptor] Erreur serveur (Blob) :', text);
            }
          });
        } else {
          console.error('[jwtInterceptor] Erreur serveur :', error.error);
        }
      }
      
      // Si la session est expirée ou non autorisée (HTTP 401), je déconnecte l'utilisateur et le redirige vers /login
      if (error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
