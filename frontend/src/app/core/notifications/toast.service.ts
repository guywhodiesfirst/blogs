import { Injectable, signal } from "@angular/core";

export type ToastTone = "info" | "success" | "error";

export interface ToastItem {
    id: number;
    message: string;
    tone: ToastTone;
}

@Injectable({ providedIn: "root" })
export class ToastService {
    private nextId = 1;
    readonly toasts = signal<ToastItem[]>([]);

    show(message: string, tone: ToastTone = "info", durationMs = 4000): void {
        const id = this.nextId++;
        this.toasts.update((list) => [...list, { id, message, tone }]);

        if (durationMs > 0) {
            setTimeout(() => this.dismiss(id), durationMs);
        }
    }

    error(message: string, durationMs = 5000): void {
        this.show(message, "error", durationMs);
    }

    success(message: string, durationMs = 3500): void {
        this.show(message, "success", durationMs);
    }

    dismiss(id: number): void {
        this.toasts.update((list) => list.filter((t) => t.id !== id));
    }
}
