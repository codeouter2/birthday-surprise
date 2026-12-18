import { inject, Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';

@Injectable({ providedIn: 'root' })
export class FormsAccessService {
  private projectId: string | null = null;

  grant(projectId: string): void {
    this.projectId = projectId;
  }

  clear(): void {
    this.projectId = null;
  }

  allows(projectId: string | null): boolean {
    return !!projectId && this.projectId === projectId;
  }
}

export const formsGuard: CanActivateFn = async (route) => {
  const access = inject(FormsAccessService);
  const auth = inject(AdminAuthService);
  const router = inject(Router);

  if (access.allows(route.paramMap.get('uniqueId'))) return true;
  if (await auth.isSignedIn()) return true;

  return router.createUrlTree(['/start-surprise']);
};
export const previewGuard: CanActivateFn = (route, state) => {
  if (!route.queryParamMap.has('step')) return true;
  return formsGuard(route, state);
};