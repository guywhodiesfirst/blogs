import { Injectable } from "@nestjs/common";
import type { OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Pool } from "pg";
import { config } from "../config";

@Injectable()
export class PostgresService extends Pool implements OnModuleInit, OnModuleDestroy {
    constructor() {
        super({ connectionString: config.connectionString });
    }

    async onModuleInit() {
        await this.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    }

    async onModuleDestroy() {
        await this.end();
    }
}
