import "dotenv/config";

export const config = {
    port: process.env.PORT || 3000,
    connectionString: process.env.MONGO_DB_CONNECTION_STRING || "mongodb://localhost:27017/blog",
};
