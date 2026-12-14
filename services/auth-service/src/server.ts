import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { config } from "./config";

const { port } = config;

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(port);
    console.log(`App service is running on port ${port}`);
}
bootstrap();
