import "dotenv/config";

export const config = {
    port: process.env.PORT || 3001,
    connectionString:
        process.env.POSTGRES_CONNECTION_STRING ||
        "postgresql://auth_user:auth_password@localhost:5433/auth_db",
    jwtSecret: process.env.JWT_SECRET || "your_jwt_secret_key_that_should_be_long_and_secure",
};
