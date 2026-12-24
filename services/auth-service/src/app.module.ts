import { Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { AllExceptionsFilter } from "./middlewares/allExceptionsFilter";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./db/database.module";

@Module({
    imports: [DatabaseModule, AuthModule],
    providers: [
        {
            provide: APP_FILTER,
            useClass: AllExceptionsFilter,
        },
    ],
    controllers: [],
})
export class AppModule {}
