import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { catchError, throwError } from "rxjs";
import { AuthService } from "./auth.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.accessToken();

    const isAuthLoginOrRefresh =
        req.url.includes("/api/auth/login") || req.url.includes("/api/auth/refresh");

    const requestToSend =
        token && !isAuthLoginOrRefresh
            ? req.clone({
                  setHeaders: {
                      Authorization: `Bearer ${token}`,
                  },
              })
            : req;

    return next(requestToSend).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401 && !isAuthLoginOrRefresh) {
                authService.clearSession();
            }
            return throwError(() => error);
        })
    );
};
