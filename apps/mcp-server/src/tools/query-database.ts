import { z } from "zod";
import { db } from "../db/connection.js";
import { sqlValidator } from "../db/validator.js";
import { config } from "../utils/config.js";
import logger from "../utils/logger.js";

// Input schema for the query_database tool
export const queryDatabaseSchema = z.object({
  query: z.string().min(1, "Query cannot be empty"),
  maxRows: z.number().int().positive().max(10000).optional(),
  timeout: z.number().int().positive().max(300000).optional(), // Max 5 minutes
});

export type QueryDatabaseInput = z.infer<typeof queryDatabaseSchema>;

export interface QueryDatabaseResult {
  success: boolean;
  data?: Array<Record<string, unknown>>;
  rowCount?: number;
  executionTime?: number;
  fields?: Array<{ name: string; type: string }>;
  error?: string;
  warnings?: string[];
}

export class QueryDatabaseTool {
  async execute(input: QueryDatabaseInput): Promise<QueryDatabaseResult> {
    const startTime = Date.now();

    try {
      // Validate input
      logger.info("Validating input", { input });
      const validatedInput = queryDatabaseSchema.parse(input);
      const {
        query,
        maxRows = config.security.maxRows,
        timeout = config.security.maxQueryExecutionTime,
      } = validatedInput;

      logger.info("Executing database query", {
        queryLength: query.length,
        maxRows,
        timeout,
      });

      // Validate SQL query
      const validationResult = sqlValidator.validate(query);
      if (!validationResult.isValid) {
        logger.warn("Query validation failed", {
          errors: validationResult.errors,
          query: query.substring(0, 100),
        });

        return {
          success: false,
          error: `Query validation failed: ${validationResult.errors.join(
            ", "
          )}`,
        };
      }

      const sanitizedQuery = validationResult.sanitizedQuery!;

      // Add LIMIT clause if not present and maxRows is specified
      const finalQuery = this.addLimitClause(sanitizedQuery, maxRows);

      // Execute query with timeout
      const result = await Promise.race([
        this.executeQuery(finalQuery),
        this.createTimeoutPromise(timeout),
      ]);

      const executionTime = Date.now() - startTime;

      logger.info("Query executed successfully", {
        executionTime,
        rowCount: result.rowCount,
        fieldsCount: result.fields?.length || 0,
      });

      return {
        success: true,
        data: result.rows as Array<Record<string, unknown>>,
        rowCount: result.rowCount,
        executionTime,
        fields: result.fields?.map((field) => ({
          name: field.name,
          type: this.mapDataType(field.dataTypeID),
        })),
        ...(validationResult.warnings.length > 0 && {
          warnings: validationResult.warnings,
        }),
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";

      logger.error("Query execution failed", {
        error: errorMessage,
        executionTime,
        query: input.query.substring(0, 100),
      });

      return {
        success: false,
        error: errorMessage,
        executionTime,
      };
    }
  }

  private async executeQuery(query: string) {
    try {
      return await db.query(query);
    } catch (error) {
      if (error instanceof Error) {
        // Map common PostgreSQL errors to user-friendly messages
        if (
          error.message.includes("relation") &&
          error.message.includes("does not exist")
        ) {
          throw new Error("Table or view does not exist");
        }
        if (
          error.message.includes("column") &&
          error.message.includes("does not exist")
        ) {
          throw new Error("Column does not exist");
        }
        if (error.message.includes("syntax error")) {
          throw new Error("SQL syntax error");
        }
        if (error.message.includes("permission denied")) {
          throw new Error("Permission denied - insufficient privileges");
        }
      }
      throw error;
    }
  }

  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Query execution timed out after ${timeout}ms`));
      }, timeout);
    });
  }

  private addLimitClause(query: string, maxRows: number): string {
    const upperQuery = query.toUpperCase();

    // Check if LIMIT clause already exists
    if (upperQuery.includes(" LIMIT ")) {
      return query;
    }

    // For SELECT queries, add LIMIT clause
    if (upperQuery.trimStart().startsWith("SELECT")) {
      return `${query} LIMIT ${maxRows}`;
    }

    return query;
  }

  private mapDataType(dataTypeID: number): string {
    // PostgreSQL data type OID mappings
    const typeMap: Record<number, string> = {
      16: "boolean",
      17: "bytea",
      18: "char",
      19: "name",
      20: "bigint",
      21: "smallint",
      23: "integer",
      25: "text",
      700: "real",
      701: "double precision",
      1043: "varchar",
      1082: "date",
      1083: "time",
      1114: "timestamp",
      1184: "timestamptz",
      1700: "numeric",
      2950: "uuid",
      114: "json",
      3802: "jsonb",
    };

    return typeMap[dataTypeID] || "unknown";
  }
}

export const queryDatabaseTool = new QueryDatabaseTool();
