import "dotenv/config";

export const config = {
    port: process.env.PORT || 3000,
    connectionString: process.env.MONGO_DB_CONNECTION_STRING || "mongodb://localhost:27017/blog",
    jwtSecret: process.env.JWT_SECRET || "your_jwt_secret_key_that_should_be_long_and_secure",
};
