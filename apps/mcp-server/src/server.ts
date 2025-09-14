import express from "express";
import cors from "cors";
import helmet from "helmet";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

import { config } from "./utils/config.js";
import logger from "./utils/logger.js";
import { db } from "./db/connection.js";
import {
  tools,
  queryDatabaseTool,
  queryDatabaseSchema,
} from "./tools/index.js";
import { authenticateApiKey, AuthenticatedRequest } from "./middleware/auth.js";
import { requestLogging, errorLogging } from "./middleware/logging.js";

class MCPDatabaseServer {
  private app: express.Application;
  private mcpServer: Server;

  constructor() {
    this.app = express();
    this.mcpServer = new Server(
      {
        name: config.mcp.serverName,
        version: config.mcp.version,
        description: config.mcp.description,
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupExpress();
    this.setupMCPHandlers();
  }

  private setupExpress(): void {
    // Security middleware
    this.app.use(
      helmet({
        contentSecurityPolicy: false, // Allow for API usage
      })
    );

    // CORS configuration
    this.app.use(
      cors({
        origin: process.env.ALLOWED_ORIGINS?.split(",") || [
          "http://localhost:3000",
        ],
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
        credentials: true,
      })
    );

    // Body parsing
    this.app.use(express.json({ limit: "1mb" }));
    this.app.use(express.urlencoded({ extended: true }));

    // Logging middleware
    this.app.use(requestLogging);

    // Health check endpoint (no auth required)
    this.app.get("/health", async (_req, res) => {
      const dbHealthy = await db.healthCheck();
      const dbStats = db.getPoolStats();

      res.json({
        status: dbHealthy ? "healthy" : "unhealthy",
        timestamp: new Date().toISOString(),
        services: {
          database: db.getConnectionStatus(),
          mcp: "running",
        },
        database: {
          healthy: dbHealthy,
          ...dbStats,
        },
        version: config.mcp.version,
      });
    });

    // MCP tools endpoint (requires auth)
    this.app.get("/tools", authenticateApiKey, (_req, res) => {
      res.json({
        tools,
        serverInfo: {
          name: config.mcp.serverName,
          version: config.mcp.version,
          description: config.mcp.description,
        },
      });
    });

    // Tool execution endpoint (requires auth)
    this.app.post(
      "/tools/:toolName",
      authenticateApiKey,
      async (req: AuthenticatedRequest, res) => {
        const { toolName } = req.params;
        const { arguments: toolArgs } = req.body;

        try {
          const result = await this.executeTool(
            toolName,
            toolArgs,
            req.user?.id
          );
          res.json(result);
        } catch (error) {
          logger.error("Tool execution failed", {
            toolName,
            error: error instanceof Error ? error.message : String(error),
            userId: req.user?.id,
          });

          res.status(400).json({
            error:
              error instanceof Error ? error.message : "Tool execution failed",
            code: "TOOL_EXECUTION_ERROR",
            toolName,
          });
        }
      }
    );

    // Error handling
    this.app.use(errorLogging);

    // 404 handler
    this.app.use("*", (req, res) => {
      res.status(404).json({
        error: "Endpoint not found",
        code: "NOT_FOUND",
        path: req.originalUrl,
      });
    });
  }

  private setupMCPHandlers(): void {
    // List available tools
    this.mcpServer.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: tools.map((tool) => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
        })),
      };
    });

    // Handle tool calls
    this.mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        const result = await this.executeTool(name, args);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        logger.error("MCP tool execution failed", {
          toolName: name,
          error: errorMessage,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  success: false,
                  error: errorMessage,
                },
                null,
                2
              ),
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async executeTool(
    toolName: string,
    args: unknown,
    userId?: string
  ): Promise<unknown> {
    logger.info("Executing tool", {
      toolName,
      userId,
      argsType: typeof args,
    });

    switch (toolName) {
      case "query_database":
        return await queryDatabaseTool.execute(
          args as z.infer<typeof queryDatabaseSchema>
        );

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  async start(): Promise<void> {
    try {
      // Create logs directory
      await import("fs/promises").then((fs) =>
        fs.mkdir("logs", { recursive: true })
      );

      // Connect to database
      await db.connect();
      logger.info("Database connection established");

      // Start Express server
      const server = this.app.listen(config.port, () => {
        logger.info(`MCP Server running on port ${config.port}`, {
          nodeEnv: config.nodeEnv,
          port: config.port,
          serverName: config.mcp.serverName,
          version: config.mcp.version,
        });
      });

      // Handle graceful shutdown
      process.on("SIGTERM", async () => {
        logger.info("SIGTERM received, shutting down gracefully");
        server.close(async () => {
          await db.disconnect();
          process.exit(0);
        });
      });

      process.on("SIGINT", async () => {
        logger.info("SIGINT received, shutting down gracefully");
        server.close(async () => {
          await db.disconnect();
          process.exit(0);
        });
      });

      // Start MCP server for stdio transport (optional)
      if (process.env.MCP_STDIO === "true") {
        const transport = new StdioServerTransport();
        await this.mcpServer.connect(transport);
        logger.info("MCP Server connected via stdio transport");
      }
    } catch (error) {
      logger.error("Failed to start server", error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new MCPDatabaseServer();
server.start().catch((error) => {
  logger.error("Fatal error starting server", error);
  process.exit(1);
});
