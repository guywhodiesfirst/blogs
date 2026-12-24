import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { catchError, throwError } from "rxjs";
import { ToastService } from "../notifications/toast.service";
import { resolveHttpError } from "./http-error.util";

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
    const toast = inject(ToastService);

    return next(req).pipe(
        catchError((err: unknown) => {
            toast.error(resolveHttpError(err, "Something went wrong. Please try again."));
            return throwError(() => err);
        })
    );
};
