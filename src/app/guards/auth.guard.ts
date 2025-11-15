import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Precisa estar logado
  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  // Se a rota exigir endereço, validar que o usuário possui ao menos 1 endereço
  const requireAddress = !!route.data && (route.data as any)['requireAddress'];
  if (requireAddress) {
    const raw = localStorage.getItem('currentUser');
    const user = raw ? JSON.parse(raw) : null;
    const addrs = Array.isArray(user?.addresses) ? user.addresses : [];
    if (!addrs || addrs.length === 0) {
      return router.createUrlTree(['/user-area']);
    }
  }

  return true;
};