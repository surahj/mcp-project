import { queryDatabaseTool, queryDatabaseSchema } from "./query-database.js";

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const tools: MCPTool[] = [
  {
    name: "query_database",
    description:
      "Execute a SQL query against the PostgreSQL database. Only SELECT queries are allowed for security reasons. The query will be validated and sanitized before execution.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The SQL query to execute. Must be a SELECT statement.",
        },
        maxRows: {
          type: "number",
          description:
            "Maximum number of rows to return (default: 1000, max: 10000)",
          minimum: 1,
          maximum: 10000,
        },
        timeout: {
          type: "number",
          description:
            "Query timeout in milliseconds (default: 30000, max: 300000)",
          minimum: 1000,
          maximum: 300000,
        },
      },
      required: ["query"],
    },
  },
];

export { queryDatabaseTool, queryDatabaseSchema };
