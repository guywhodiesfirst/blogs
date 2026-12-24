import { HttpClient } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { finalize, Observable, shareReplay, tap } from "rxjs";

const ACCESS_TOKEN_KEY = "blogs_access_token";
const REFRESH_TOKEN_KEY = "blogs_refresh_token";
const USER_KEY = "blogs_auth_user";

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthUser {
    id: string;
    email: string;
    username: string;
}

export interface RegisterRequest {
    email: string;
    username: string;
    password: string;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
}

@Injectable({ providedIn: "root" })
export class AuthService {
    private readonly http = inject(HttpClient);

    private refreshInFlight$: Observable<LoginResponse> | null = null;

    private readonly tokenSignal = signal<string | null>(this.readStorage(ACCESS_TOKEN_KEY));
    private readonly refreshTokenSignal = signal<string | null>(
        this.readStorage(REFRESH_TOKEN_KEY)
    );
    private readonly userSignal = signal<AuthUser | null>(this.readStoredUser());

    readonly accessToken = this.tokenSignal.asReadonly();
    readonly refreshToken = this.refreshTokenSignal.asReadonly();
    readonly user = this.userSignal.asReadonly();
    readonly isAuthenticated = computed(() => Boolean(this.tokenSignal()));

    login(payload: LoginRequest) {
        return this.http.post<LoginResponse>("/api/auth/login", payload).pipe(
            tap((res) => {
                this.applySession(res);
            })
        );
    }

    register(data: RegisterRequest): Observable<LoginResponse> {
        return this.http.post<LoginResponse>("/api/auth/register", data).pipe(
            tap((res) => {
                if (res?.accessToken) {
                    this.applySession(res);
                }
            })
        );
    }

    refresh() : Observable<LoginResponse> {
        const refreshToken = this.refreshToken();
        if (!refreshToken) {
            this.clearSession();
            throw new Error("No refresh token available");
        }
         if (!this.refreshInFlight$) {
            this.refreshInFlight$ = this.http
                .post<LoginResponse>("/api/auth/refresh", { refreshToken })
                .pipe(
                    tap((res) => {
                        if (res?.accessToken) {
                            this.applySession(res);
                        }
                    }),
                    finalize(() => {
                        this.refreshInFlight$ = null;
                    }),
                    shareReplay(1)
                );
        }

        return this.refreshInFlight$;
    }

    applySession(session: LoginResponse): void {
        this.setAccessToken(session.accessToken);
        this.setRefreshToken(session.refreshToken);
        this.setUser(session.user);
    }

    setAccessToken(token: string | null): void {
        this.tokenSignal.set(token);
        this.writeStorage(ACCESS_TOKEN_KEY, token);
    }

    setRefreshToken(token: string | null): void {
        this.refreshTokenSignal.set(token);
        this.writeStorage(REFRESH_TOKEN_KEY, token);
    }

    setUser(user: AuthUser | null): void {
        this.userSignal.set(user);
        if (typeof localStorage === "undefined") return;

        if (user) {
            localStorage.setItem(USER_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(USER_KEY);
        }
    }

    clearSession(): void {
        this.tokenSignal.set(null);
        this.refreshTokenSignal.set(null);
        this.userSignal.set(null);

        if (typeof localStorage === "undefined") return;
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    private readStorage(key: string): string | null {
        if (typeof localStorage === "undefined") return null;
        return localStorage.getItem(key);
    }

    private writeStorage(key: string, value: string | null): void {
        if (typeof localStorage === "undefined") return;
        if (value) {
            localStorage.setItem(key, value);
        } else {
            localStorage.removeItem(key);
        }
    }

    private readStoredUser(): AuthUser | null {
        const raw = this.readStorage(USER_KEY);
        if (!raw) return null;

        try {
            return JSON.parse(raw) as AuthUser;
        } catch {
            return null;
        }
    }
}
