import { HttpErrorResponse } from "@angular/common/http";

export function resolveHttpError(err: unknown, fallback: string): string {
    if (!(err instanceof HttpErrorResponse)) return fallback;
    if (err.status === 0) return "Unable to connect right now.";
    if (err.status >= 500) return "Something went wrong on our side.";

    const message = (err.error as { error?: unknown } | null)?.error;
    return typeof message === "string" && message.trim() ? message : fallback;
}
