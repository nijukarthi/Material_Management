import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from './models';
import { Store } from './store';

/** Role-based access control: owner and site manager areas are separate */
export const roleGuard = (role: Role): CanActivateFn => () => {
  const store = inject(Store);
  const router = inject(Router);
  if (!store.authed()) return router.createUrlTree(['/login']);
  return store.role() === role || router.createUrlTree([store.home()]);
};

/** The login page is only for signed-out users */
export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  return !store.authed() || inject(Router).createUrlTree([store.home()]);
};
