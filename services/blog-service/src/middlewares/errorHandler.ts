import { Elysia } from "elysia";
import ApiError from "../errors/ApiError.ts";

export const errorHandler = new Elysia({ name: "error-middleware" }).onError(({ error, set }) => {
    if (error instanceof ApiError) {
        set.status = error.status;
        return {
            error: error.message,
            ...(error.innerError && { details: error.innerError }),
        };
    }

    console.error("Unhandled Error:", error);
    set.status = 500;
    return { error: "Internal server error" };
});
