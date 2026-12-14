import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { config } from "../config";

const { jwtSecret } = config;

@Module({
    imports: [
        JwtModule.register({
            global: true,
            secret: jwtSecret || "dev-secret-change-me",
            signOptions: { expiresIn: "15m" },
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService],
})
export class AuthModule {}
