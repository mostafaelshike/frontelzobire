import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoadingService } from './loading.service';
import { timer, throwError, of } from 'rxjs';
import { concatMap, catchError, finalize } from 'rxjs/operators';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);
  loadingService.show();
  const startTime = Date.now();

  return next(req).pipe(
    concatMap((event) => {
      if (event instanceof HttpResponse) {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 2000 - elapsed);
        if (remaining > 0) {
          return timer(remaining).pipe(concatMap(() => of(event)));
        }
      }
      return of(event);
    }),
    catchError((err) => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 2000 - elapsed);
      if (remaining > 0) {
        return timer(remaining).pipe(concatMap(() => throwError(() => err)));
      }
      return throwError(() => err);
    }),
    finalize(() => {
      loadingService.hide();
    })
  );
};
