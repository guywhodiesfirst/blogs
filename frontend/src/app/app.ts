import { JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService } from './core/auth/auth.service';
import { LoginComponent } from './features/auth/login.component';

@Component({
  selector: 'app-root',
  imports: [JsonPipe, LoginComponent],
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);

  protected onLogout(): void {
    this.auth.clearSession();
  }
}