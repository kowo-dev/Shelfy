import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AccountStore } from '@domain/account';

export const guestOnly: CanActivateFn = () =>
  inject(AccountStore).user() ? inject(Router).createUrlTree(['/']) : true;
