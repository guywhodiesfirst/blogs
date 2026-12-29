import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Observable, catchError, finalize, shareReplay, switchMap, throwError } from "rxjs";
import { AuthService } from "./auth.service";

type AuthSession = { accessToken?: string } | null | undefined;

let refreshInFlight$: Observable<AuthSession> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.accessToken();

    const isAuthEndpoint =
        req.url.includes("/api/auth/login") ||
        req.url.includes("/api/auth/register") ||
        req.url.includes("/api/auth/refresh");

    const requestToSend =
        token && !isAuthEndpoint
            ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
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

            if (!refreshInFlight$) {
                try {
                    refreshInFlight$ = authService.refresh().pipe(
                        shareReplay({ bufferSize: 1, refCount: false }),
                        finalize(() => {
                            refreshInFlight$ = null;
                        })
                    );
                } catch (syncErr) {
                    authService.clearSession();
                    return throwError(() => syncErr);
                }
            }

            return refreshInFlight$.pipe(
                switchMap((session) => {
                    const nextToken = session?.accessToken ?? authService.accessToken();
                    const retryReq = nextToken
                        ? req.clone({ setHeaders: { Authorization: `Bearer ${nextToken}` } })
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
