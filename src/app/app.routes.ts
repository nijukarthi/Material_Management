import { Routes } from '@angular/router';
import { Shell } from './layout/shell';
import { guestGuard, roleGuard } from './core/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'owner/dashboard' },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./auth/login').then(m => m.Login) },
  {
    path: 'owner',
    component: Shell,
    canActivate: [roleGuard('owner')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', data: { title: 'Dashboard' }, loadComponent: () => import('./owner/dashboard').then(m => m.Dashboard) },
      { path: 'sites', data: { title: 'Create Construction Site' }, loadComponent: () => import('./owner/sites').then(m => m.Sites) },
      { path: 'finance', data: { title: 'Site Finance' }, loadComponent: () => import('./owner/finance').then(m => m.Finance) },
      { path: 'finance/:id', data: { title: 'Site Money Trail' }, loadComponent: () => import('./owner/site-finance').then(m => m.SiteFinance) },
      { path: 'materials', data: { title: 'Material Master' }, loadComponent: () => import('./owner/materials').then(m => m.Materials) },
      { path: 'requests', data: { title: 'Material Requests' }, loadComponent: () => import('./owner/requests').then(m => m.Requests) },
      { path: 'requests/:id', data: { title: 'Review Request' }, loadComponent: () => import('./owner/request-review').then(m => m.RequestReview) },
      { path: 'stock', data: { title: 'Stock Calculation' }, loadComponent: () => import('./shared/stock').then(m => m.Stock) },
      { path: 'stage-wise', data: { title: 'Stage-wise Consumption' }, loadComponent: () => import('./shared/stage-wise').then(m => m.StageWise) },
      { path: 'reports', data: { title: 'Reports and Analytics' }, loadComponent: () => import('./owner/reports').then(m => m.Reports) },
      { path: 'transfer', data: { title: 'Transfer Idle Material' }, loadComponent: () => import('./owner/transfer').then(m => m.Transfer) },
      { path: 'history', data: { title: 'Material History' }, loadComponent: () => import('./owner/history').then(m => m.History) }
    ]
  },
  {
    path: 'site',
    component: Shell,
    canActivate: [roleGuard('manager')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', data: { title: 'Home' }, loadComponent: () => import('./manager/home').then(m => m.Home) },
      { path: 'request', data: { title: 'Request Indent Quantity' }, loadComponent: () => import('./manager/request-form').then(m => m.RequestForm) },
      { path: 'receive', data: { title: 'Receive Material' }, loadComponent: () => import('./manager/receive').then(m => m.Receive) },
      { path: 'usage', data: { title: 'Record Usage' }, loadComponent: () => import('./manager/usage').then(m => m.Usage) },
      { path: 'stock', data: { title: 'My Stock' }, loadComponent: () => import('./shared/stock').then(m => m.Stock) },
      { path: 'stage-wise', data: { title: 'Stage-wise Consumption' }, loadComponent: () => import('./shared/stage-wise').then(m => m.StageWise) },
      { path: 'requests', data: { title: 'My Requests' }, loadComponent: () => import('./manager/my-requests').then(m => m.MyRequests) }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
