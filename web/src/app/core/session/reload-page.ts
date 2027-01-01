import { DOCUMENT, inject, InjectionToken } from '@angular/core';

export const RELOAD_PAGE = new InjectionToken<() => void>('RELOAD_PAGE', {
  factory: () => {
    const document = inject(DOCUMENT);
    return () => document.location.reload();
  },
});
