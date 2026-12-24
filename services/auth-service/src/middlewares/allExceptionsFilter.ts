import {
    type ArgumentsHost,
    Catch,
    type ExceptionFilter,
    HttpException,
    HttpStatus,
} from "@nestjs/common";
import { ZodError, z } from "zod";

interface HttpExceptionPayload {
    message?: string | string[];
    error?: string;
}

interface JsonResponse {
    status(code: number): {
        json(body: unknown): void;
    };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): void {
        const res = host.switchToHttp().getResponse<JsonResponse>();

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const rawResponse = exception.getResponse();

            if (typeof rawResponse === "string") {
                res.status(status).json({ error: rawResponse });
                return;
            }

            if (typeof rawResponse === "object" && rawResponse !== null) {
                const body = rawResponse as HttpExceptionPayload;
                const message = Array.isArray(body.message)
                    ? body.message.join(", ")
                    : (body.message ?? exception.message);

                res.status(status).json({
                    error: message,
                    ...(Array.isArray(body.message) && { details: body.message }),
                });
                return;
            }

            res.status(status).json({ error: exception.message });
            return;
        }

        if (exception instanceof ZodError) {
            const flattened = z.flattenError(exception);
            res.status(HttpStatus.BAD_REQUEST).json({
                error: "Validation failed",
                details: flattened.fieldErrors,
            });
            return;
        }


        console.error("Unhandled Error:", exception);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            error: "Internal server error",
        });
    }
}
