import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/app.models';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['expectedRole'] as UserRole | undefined;
  const currentRole = auth.currentRole();

  if (!expectedRole || currentRole === expectedRole) {
    return true;
  }

  if (currentRole === 'ADMIN') return router.createUrlTree(['/admin/dashboard']);
  if (currentRole === 'PROVIDER') return router.createUrlTree(['/provider/dashboard']);
  if (currentRole === 'CUSTOMER') return router.createUrlTree(['/customer/dashboard']);

  return router.createUrlTree(['/login']);
};
