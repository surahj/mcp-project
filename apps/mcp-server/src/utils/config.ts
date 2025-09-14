import { z } from "zod";

const configSchema = z.object({
  port: z.number().int().positive().default(3001),
  nodeEnv: z.enum(["development", "production", "test"]).default("development"),
  database: z.object({
    host: z.string(),
    port: z.number().int().positive().default(5432),
    database: z.string(),
    username: z.string(),
    password: z.string(),
    ssl: z.boolean().default(false),
    maxConnections: z.number().int().positive().default(10),
    connectionTimeout: z.number().int().positive().default(30000),
  }),
  auth: z.object({
    apiKey: z.string().optional(),
    jwtSecret: z.string().optional(),
  }),
  mcp: z.object({
    serverName: z.string().default("database-query-assistant"),
    version: z.string().default("1.0.0"),
    description: z.string().default("MCP Server for Database Query Assistant"),
  }),
  security: z.object({
    maxQueryExecutionTime: z.number().int().positive().default(30000), // 30 seconds
    maxRows: z.number().int().positive().default(1000),
    allowedSqlKeywords: z.array(z.string()).default(["SELECT", "WITH"]),
    blockedSqlKeywords: z
      .array(z.string())
      .default([
        "INSERT",
        "UPDATE",
        "DELETE",
        "DROP",
        "CREATE",
        "ALTER",
        "TRUNCATE",
      ]),
  }),
});

export type Config = z.infer<typeof configSchema>;

function loadConfig(): Config {
  const rawConfig = {
    port: Number(process.env.PORT) || 3001,
    nodeEnv: process.env.NODE_ENV || "development",
    database: {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || "mcp-db-query-server",
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      ssl: process.env.DB_SSL === "true",
      maxConnections: Number(process.env.DB_MAX_CONNECTIONS) || 10,
      connectionTimeout: Number(process.env.DB_CONNECTION_TIMEOUT) || 30000,
    },
    auth: {
      apiKey: process.env.API_KEY,
      jwtSecret: process.env.JWT_SECRET,
    },
    mcp: {
      serverName: process.env.MCP_SERVER_NAME || "database-query-assistant",
      version: process.env.MCP_VERSION || "1.0.0",
      description:
        process.env.MCP_DESCRIPTION ||
        "MCP Server for Database Query Assistant",
    },
    security: {
      maxQueryExecutionTime:
        Number(process.env.MAX_QUERY_EXECUTION_TIME) || 30000,
      maxRows: Number(process.env.MAX_ROWS) || 1000,
      allowedSqlKeywords: process.env.ALLOWED_SQL_KEYWORDS?.split(",") || [
        "SELECT",
        "WITH",
      ],
      blockedSqlKeywords: process.env.BLOCKED_SQL_KEYWORDS?.split(",") || [
        "INSERT",
        "UPDATE",
        "DELETE",
        "DROP",
        "CREATE",
        "ALTER",
        "TRUNCATE",
      ],
    },
  };

  try {
    return configSchema.parse(rawConfig);
  } catch (error) {
    console.error("Configuration validation failed:", error);
    process.exit(1);
  }
}

export const config = loadConfig();
