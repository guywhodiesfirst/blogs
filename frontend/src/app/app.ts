import { JsonPipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { AuthService } from "./core/auth/auth.service";
import { LoginComponent } from "./features/auth/login/login.component";
import { RegisterComponent } from "./features/auth/register/register.component";

@Component({
    selector: "app-root",
    imports: [JsonPipe, LoginComponent, RegisterComponent],
    templateUrl: "./app.html",
})
export class App {
    protected readonly auth = inject(AuthService);
    protected readonly authMode = signal<"login" | "register">("login");

    protected onLogout(): void {
        this.auth.clearSession();
        this.authMode.set("login");
    }
}
