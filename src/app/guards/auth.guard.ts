import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    // Vérification optionnelle du rôle requis pour la route
    const requiredRole = route.data ? route.data['role'] : null;
    if (requiredRole && authService.getUserRole() !== requiredRole) {
      // Redirige vers le tableau de bord de base si le rôle ne correspond pas
      router.navigate(['/dashboard']);
      return false;
    }
    return true;
  }

  // Redirection vers l'écran de connexion si non authentifié
  router.navigate(['/login']);
  return false;
};
