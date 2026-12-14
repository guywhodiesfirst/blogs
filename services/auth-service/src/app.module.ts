import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./db/database.module";

@Module({
    imports: [DatabaseModule, AuthModule],
    controllers: [],
    providers: [],
})
export class AppModule {}
