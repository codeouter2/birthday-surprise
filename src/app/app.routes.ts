import { Routes } from '@angular/router';

import { adminGuard } from './birthday/admin/admin.guard';
import { formsGuard, previewGuard } from './birthday/forms/forms.guard';
import { LandingComponent } from './birthday/landing/landing.component';

export const routes: Routes = [
  { path: '', component: LandingComponent, pathMatch: 'full', title: 'quicks-surprise' },
  {
    path: 'start-surprise',
    loadComponent: () => import('./birthday/start-surprise/start-surprise.component').then(m => m.StartSurpriseComponent)
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./birthday/admin/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./birthday/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'forms/:uniqueId',
    canActivate: [formsGuard],
    loadComponent: () => import('./birthday/forms/forms-workspace/forms-workspace.component').then(m => m.FormsWorkspaceComponent)
  },
  {
    path: 'launch/:uniqueId',
    canActivate: [previewGuard],
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
    loadComponent: () => import('./birthday/launch/launch-surprise.component').then(m => m.LaunchSurpriseComponent)
  },
  { path: '**', redirectTo: 'start-surprise' }
];
