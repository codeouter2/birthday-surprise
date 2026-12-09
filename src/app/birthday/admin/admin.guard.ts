import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';

export const adminGuard: CanActivateFn = async () => {
  const authService = inject(AdminAuthService);
  const router = inject(Router);
  return await authService.isSignedIn() ? true : router.createUrlTree(['/admin/login']);
};
