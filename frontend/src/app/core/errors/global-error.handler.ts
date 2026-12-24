import { ErrorHandler, Injectable, inject } from "@angular/core";
import { ToastService } from "../notifications/toast.service";

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    private readonly toast = inject(ToastService);

    handleError(error: unknown): void {
        console.error("[GlobalErrorHandler]", error);
        this.toast.error("An unexpected error occurred.");
    }
}
