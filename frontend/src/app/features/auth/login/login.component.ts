import { HttpErrorResponse } from "@angular/common/http";
import { Component, inject, output, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { AuthService, LoginResponse } from "../../../core/auth/auth.service";
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: "app-login",
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: "./login.component.html",
})
export class LoginComponent {
    private readonly fb = inject(FormBuilder);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    readonly loggedIn = output<LoginResponse>();
    readonly switchToRegister = output<void>();

    protected readonly submitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);

    protected readonly form = this.fb.nonNullable.group({
        email: ["", [Validators.required, Validators.email]],
        password: ["", [Validators.required, Validators.minLength(4)]],
    });

    protected onSubmit(): void {
        if (this.form.invalid || this.submitting()) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting.set(true);
        this.errorMessage.set(null);

        this.auth.login(this.form.getRawValue()).subscribe({
            next: async (res) => {
                this.submitting.set(false);
                this.loggedIn.emit(res);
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
        if (err.status === 401) {
            return "Invalid email or password.";
        }
        if (err.status === 429) {
            return "Too many sign-in attempts. Please wait a moment and try again.";
        }
        if (err.status >= 500) {
            return "Something went wrong on our side. Please try again later.";
        }

        return (
            this.extractBackendMessage(err.error) ??
            "Unable to sign in. Check your details and try again."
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
