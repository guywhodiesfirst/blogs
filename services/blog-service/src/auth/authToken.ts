import { jwtVerify } from "jose";
import { config } from "../config.ts";
import ApiError from "../errors/ApiError.ts";

export interface AuthTokenPayload {
    sub: string;
    username: string;
    email: string;
    type: "access" | "refresh";
}

const getSecretKey = (): Uint8Array => {
    const secret = config.jwtSecret;
    if (!secret) {
        throw ApiError.Internal("JWT secret is not set");
    }
    return new TextEncoder().encode(secret);
};

export function extractBearerToken(authorizationHeader?: string): string {
    if (!authorizationHeader) {
        throw ApiError.Unauthorized("Missing authorization token");
    }

    const parts = authorizationHeader.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
        throw ApiError.Unauthorized("Invalid authorization header format");
    }

    return parts[1];
}

export async function verifyAccessToken(authorizationHeader?: string): Promise<AuthTokenPayload> {
    const token = extractBearerToken(authorizationHeader);
    const secretKey = getSecretKey();

    try {
        const { payload } = await jwtVerify(token, secretKey);

        if (
            payload.type !== "access" ||
            typeof payload.sub !== "string" ||
            typeof payload.username !== "string" ||
            typeof payload.email !== "string"
        ) {
            throw ApiError.Unauthorized("Invalid access token payload");
        }

        return {
            sub: payload.sub,
            username: payload.username,
            email: payload.email,
            type: "access",
        };
    } catch (err) {
        if (err instanceof ApiError) {
            throw err;
        }

        const cause = err instanceof Error ? err : null;
        throw ApiError.Unauthorized("Invalid or expired access token", cause);
    }
}
