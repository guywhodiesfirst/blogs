import { Component, inject } from "@angular/core";
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { AuthService } from "./core/auth/auth.service";
import { ToastContainerComponent } from "./shared/components/toast-container/toast-container.component";

@Component({
    selector: "app-root",
    imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
    templateUrl: "./app.html",
})
export class App {
    protected readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    protected onLogout(): void {
        this.auth.clearSession();
        void this.router.navigate(["/login"]);
    }
}
