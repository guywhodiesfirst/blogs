import { Body, Controller, Get, Headers, Post, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "./auth.service";

interface AccessTokenPayload {
    sub: string;
    email: string;
    username: string;
    type?: string;
}

@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly jwt: JwtService
    ) {}

    @Post("register")
    register(@Body() body: { email: string; username: string; password: string }) {
        return this.authService.register(body.email, body.username, body.password);
    }

    @Post("login")
    login(@Body() body: { email: string; password: string }) {
        return this.authService.login(body.email, body.password);
    }

    @Post("refresh")
    refresh(@Body() body: { refreshToken: string }) {
        return this.authService.refresh(body.refreshToken);
    }

    @Get("me")
    async me(@Headers("authorization") authHeader?: string) {
        const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
        if (!token) {
            throw new UnauthorizedException();
        }

        try {
            const payload = await this.jwt.verifyAsync<AccessTokenPayload>(token);
            if (payload.type !== "access") {
                throw new UnauthorizedException();
            }

            return {
                id: payload.sub,
                email: payload.email,
                username: payload.username,
            };
        } catch {
            throw new UnauthorizedException();
        }
    }
}
