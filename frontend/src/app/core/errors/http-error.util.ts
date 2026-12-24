import { HttpErrorResponse } from "@angular/common/http";

export function resolveHttpError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
        if (err.status === 0) {
            return "Unable to connect right now. Check your connection and try again.";
        }
        if (err.status === 401) {
            return "Your session has expired. Please sign in again.";
        }
        if (err.status === 403) {
            return "You do not have permission to perform this action.";
        }
        if (err.status >= 500) {
            return "Something went wrong on our side. Please try again later.";
        }

        const error =
            typeof err.error === "object" && err.error !== null && "error" in err.error
                ? (err.error as { error?: unknown }).error
                : null;

        if (typeof error === "string" && error.trim()) {
            return error;
        }
    }

    return fallback;
}
