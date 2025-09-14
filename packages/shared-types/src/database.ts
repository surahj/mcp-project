/**
 * Database types for Database Query Assistant
 */

export interface DatabaseQueryResult {
  rows: Record<string, unknown>[];
  rowCount: number;
  fields: DatabaseField[];
  executionTime: number;
}

export interface DatabaseField {
  name: string;
  dataType: string;
  nullable: boolean;
}

export interface DatabaseConnection {
  host: string;
  port: number;
  database: string;
  username: string;
  ssl?: boolean;
}

export interface QueryValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  sanitizedQuery?: string;
}

export interface QueryExecutionLog {
  id: string;
  query: string;
  timestamp: Date;
  executionTime: number;
  rowCount: number;
  userId?: string;
  success: boolean;
  error?: string;
}
