import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { catchError, switchMap, throwError } from "rxjs";
import { AuthService } from "./auth.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.accessToken();

    const isAuthEndpoint =
        req.url.includes("/api/auth/login") ||
        req.url.includes("/api/auth/register") ||
        req.url.includes("/api/auth/refresh");

    const requestToSend =
        token && !isAuthEndpoint
            ? req.clone({
                  setHeaders: {
                      Authorization: `Bearer ${token}`,
                  },
              })
            : req;

    return next(requestToSend).pipe(
        catchError((error: unknown) => {
            if (
                !(error instanceof HttpErrorResponse) ||
                error.status !== 401 ||
                isAuthEndpoint
            ) {
                return throwError(() => error);
            }

            let refresh$;
            try {
                refresh$ = authService.refresh();
            } catch (syncErr) {
                authService.clearSession();
                return throwError(() => syncErr);
            }

            return refresh$.pipe(
                switchMap((session) => {
                    const retryReq = session?.accessToken
                        ? req.clone({
                              setHeaders: {
                                  Authorization: `Bearer ${session.accessToken}`,
                              },
                          })
                        : req;

                    return next(retryReq);
                }),
                catchError((refreshError) => {
                    authService.clearSession();
                    return throwError(() => refreshError);
                })
            );
        })
    );
};
