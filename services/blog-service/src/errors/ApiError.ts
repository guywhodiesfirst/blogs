export default class ApiError extends Error {
    status: number;
    innerError: Error | null;

    constructor(message: string, status: number, innerError: Error | null = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.innerError = innerError;
    }
    static BadRequest(message: string = "Bad request", innerError: Error | null = null) {
        return new ApiError(message, 400, innerError);
    }

    static ValidationError(message: string = "Validation error", innerError: Error | null = null) {
        return new ApiError(message, 400, innerError);
    }

    static Unauthorized(message: string = "Unauthorized", innerError: Error | null = null) {
        return new ApiError(message, 401, innerError);
    }

    static Forbidden(message: string = "Forbidden", innerError: Error | null = null) {
        return new ApiError(message, 403, innerError);
    }

    static NotFound(message: string = "Not found", innerError: Error | null = null) {
        return new ApiError(message, 404, innerError);
    }

    static Internal(message: string = "Internal server error", innerError: Error | null = null) {
        return new ApiError(message, 500, innerError);
    }
}
