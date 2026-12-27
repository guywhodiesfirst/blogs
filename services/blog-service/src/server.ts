import cors from "@elysiajs/cors";
import mongoose from "mongoose";
import { Elysia } from "elysia";
import { config } from "./config";
import { blogRoutes } from "./routes/blogRoutes.ts";
import { errorHandler } from "./middlewares/errorHandler.ts";
import { startOutboxRelay } from "./messaging/outboxRelay.ts";

const { port, connectionString } = config;
const app = new Elysia();

mongoose
    .connect(connectionString)
    .then(async () => {
        console.log("MongoDB connected");
        await startOutboxRelay();
    })
    .catch((err: Error) => console.error("MongoDB connection error:", err));

app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(blogRoutes);
app.use(errorHandler);

const startServer = async () => {
    try {
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    } catch (error) {
        console.error("Failed to start the server:", error);
    }
};

startServer();
