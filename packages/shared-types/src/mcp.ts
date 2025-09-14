/**
 * MCP (Model Context Protocol) types for Database Query Assistant
 */

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface MCPToolCall {
  toolName: string;
  arguments: Record<string, unknown>;
}

export interface MCPToolResult {
  content: unknown;
  isError: boolean;
  errorMessage?: string;
}

export interface QueryDatabaseParams {
  query: string;
  maxRows?: number;
  timeout?: number;
}

export interface QueryDatabaseResult {
  data: Record<string, unknown>[];
  rowCount: number;
  executionTime: number;
  query: string;
  fields: Array<{
    name: string;
    type: string;
  }>;
}

export interface MCPServerConfig {
  name: string;
  version: string;
  description: string;
  tools: MCPTool[];
}

export interface MCPClientRequest {
  method: string;
  params?: Record<string, unknown>;
  id: string | number;
}

export interface MCPClientResponse {
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
  id: string | number;
}
