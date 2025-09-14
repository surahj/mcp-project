import { Pool, PoolClient } from "pg";
import { config } from "../utils/config.js";
import logger from "../utils/logger.js";

export class DatabaseConnection {
  private pool: Pool;
  private isConnected = false;

  constructor() {
    this.pool = new Pool({
      host: config.database.host,
      port: config.database.port,
      database: config.database.database,
      user: config.database.username,
      password: config.database.password,
      ssl: config.database.ssl ? { rejectUnauthorized: false } : false,
      max: config.database.maxConnections,
      connectionTimeoutMillis: config.database.connectionTimeout,
      idleTimeoutMillis: 30000,
      allowExitOnIdle: false,
    });

    this.pool.on("error", (err) => {
      logger.error("Unexpected error on idle client", err);
    });

    this.pool.on("connect", () => {
      logger.info("New client connected to database");
    });

    this.pool.on("remove", () => {
      logger.info("Client removed from pool");
    });
  }

  async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();

      // Test the connection
      await client.query("SELECT NOW()");
      client.release();

      this.isConnected = true;
      logger.info("Successfully connected to PostgreSQL database");
    } catch (error) {
      this.isConnected = false;
      logger.error("Failed to connect to database:", error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.pool.end();
      this.isConnected = false;
      logger.info("Disconnected from database");
    } catch (error) {
      logger.error("Error disconnecting from database:", error);
      throw error;
    }
  }

  async query<T = unknown>(
    text: string,
    params?: unknown[]
  ): Promise<{
    rows: T[];
    rowCount: number;
    fields: Array<{ name: string; dataTypeID: number }>;
  }> {
    if (!this.isConnected) {
      throw new Error("Database not connected");
    }

    const start = Date.now();
    let client: PoolClient | undefined;

    try {
      client = await this.pool.connect();
      const result = await client.query(text, params);
      const duration = Date.now() - start;

      logger.info("Query executed", {
        query: text.substring(0, 100) + (text.length > 100 ? "..." : ""),
        duration,
        rowCount: result.rowCount,
      });

      return {
        rows: result.rows,
        rowCount: result.rowCount || 0,
        fields: result.fields.map((field) => ({
          name: field.name,
          dataTypeID: field.dataTypeID,
        })),
      };
    } catch (error) {
      const duration = Date.now() - start;
      logger.error("Query failed", {
        query: text.substring(0, 100) + (text.length > 100 ? "..." : ""),
        duration,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    } finally {
      if (client) {
        client.release();
      }
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.query("SELECT 1");
      return true;
    } catch {
      return false;
    }
  }

  getConnectionStatus(): "connected" | "disconnected" {
    return this.isConnected ? "connected" : "disconnected";
  }

  getPoolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }
}

export const db = new DatabaseConnection();
