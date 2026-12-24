import { HttpErrorResponse } from "@angular/common/http";
import { Component, inject, output, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService, LoginResponse } from "../../../core/auth/auth.service";
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: "app-register",
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: "./register.component.html",
})
export class RegisterComponent {
    private readonly fb = inject(FormBuilder);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    readonly registered = output<LoginResponse>();
    readonly switchToLogin = output<void>();

    protected readonly submitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);

    protected readonly form = this.fb.nonNullable.group({
        email: ["", [Validators.required, Validators.email]],
        username: ["", [Validators.required, Validators.minLength(3)]],
        password: ["", [Validators.required, Validators.minLength(4)]],
    });

    protected onSubmit(): void {
        if (this.form.invalid || this.submitting()) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting.set(true);
        this.errorMessage.set(null);

        this.auth.register(this.form.getRawValue()).subscribe({
            next: async (res) => {
                this.submitting.set(false);
                this.registered.emit(res);
                await this.router.navigateByUrl("/");
            },
            error: (err: HttpErrorResponse) => {
                this.submitting.set(false);
                this.errorMessage.set(this.resolveErrorMessage(err));
            },
        });
    }

    private resolveErrorMessage(err: HttpErrorResponse): string {
        if (err.status === 0) {
            return "Unable to connect right now. Check your internet connection and try again.";
        }
        if (err.status === 409) {
            return "An account with this email or username already exists.";
        }
        if (err.status === 429) {
            return "Too many requests. Please wait a moment and try again.";
        }
        if (err.status >= 500) {
            return "Something went wrong on our side. Please try again later.";
        }

        return (
            this.extractBackendMessage(err.error) ??
            "Unable to create your account. Check your details and try again."
        );
    }

    private extractBackendMessage(error: unknown): string | null {
        if (typeof error !== "object" || error === null || !("message" in error)) {
            return null;
        }

        const message = (error as { message?: unknown }).message;
        if (Array.isArray(message)) {
            const items = message.filter(
                (item): item is string => typeof item === "string" && item.trim().length > 0
            );
            return items.length > 0 ? items.join(", ") : null;
        }

        return typeof message === "string" && message.trim().length > 0 ? message : null;
    }
}
