import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomUUID } from "crypto";
import { PostgresService } from "../db/postgres.service";

interface UserRow {
    id: string;
    email: string;
    username: string;
    password_hash: string;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly db: PostgresService,
        private readonly jwt: JwtService
    ) {}

    async register(email: string, username: string, password: string) {
        const normalizedEmail = email.toLowerCase().trim();
        const cleanUsername = username.trim();
        const id = randomUUID();
        const passwordHash = await Bun.password.hash(password);

        try {
            const { rows } = await this.db.query<UserRow>(
                `
        INSERT INTO users (id, email, username, password_hash)
        VALUES ($1, $2, $3, $4)
        RETURNING id, email, username, password_hash
        `,
                [id, normalizedEmail, cleanUsername, passwordHash]
            );

            const createdUser = rows[0];
            if (!createdUser) {
                throw new Error("Failed to create user");
            }

            return this.issueTokens(createdUser);
        } catch (err: unknown) {
            const pgCode = (err as { code?: string })?.code;
            if (pgCode === "23505") {
                throw new ConflictException("User with this email or username already exists");
            }
            throw err;
        }
    }

    async login(email: string, password: string) {
        const normalizedEmail = email.toLowerCase().trim();

        const { rows } = await this.db.query<UserRow>(
            `
      SELECT id, email, username, password_hash
      FROM users
      WHERE email = $1
      `,
            [normalizedEmail]
        );

        const user = rows[0];
        if (!user) throw new UnauthorizedException("Invalid credentials");

        const ok = await Bun.password.verify(password, user.password_hash);
        if (!ok) throw new UnauthorizedException("Invalid credentials");

        return this.issueTokens(user);
    }

    async refresh(refreshToken: string) {
        try {
            const payload = await this.jwt.verifyAsync<{
                sub: string;
                type?: string;
            }>(refreshToken);

            if (payload.type !== "refresh") {
                throw new UnauthorizedException();
            }

            const { rows } = await this.db.query<UserRow>(
                `
        SELECT id, email, username, password_hash
        FROM users
        WHERE id = $1
        `,
                [payload.sub]
            );

            const user = rows[0];
            if (!user) throw new UnauthorizedException();

            return this.issueTokens(user);
        } catch {
            throw new UnauthorizedException("Invalid refresh token");
        }
    }

    private async issueTokens(user: UserRow) {
        const payload = {
            sub: user.id,
            email: user.email,
            username: user.username,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwt.signAsync({ ...payload, type: "access" }, { expiresIn: "15m" }),
            this.jwt.signAsync({ sub: user.id, type: "refresh" }, { expiresIn: "7d" }),
        ]);

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
            },
        };
    }
}
