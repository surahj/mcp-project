import { config } from "../utils/config.js";
import logger from "../utils/logger.js";

export interface QueryValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  sanitizedQuery?: string;
}

export class SQLValidator {
  private readonly allowedKeywords: Set<string>;
  private readonly blockedKeywords: Set<string>;
  private readonly maxQueryLength = 5000;

  constructor() {
    this.allowedKeywords = new Set(
      config.security.allowedSqlKeywords.map((k) => k.toUpperCase())
    );
    this.blockedKeywords = new Set(
      config.security.blockedSqlKeywords.map((k) => k.toUpperCase())
    );
  }

  validate(query: string): QueryValidationResult {
    const result: QueryValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
    };

    // Basic input validation
    if (!query || typeof query !== "string") {
      result.errors.push("Query must be a non-empty string");
      result.isValid = false;
      return result;
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length === 0) {
      result.errors.push("Query cannot be empty");
      result.isValid = false;
      return result;
    }

    if (trimmedQuery.length > this.maxQueryLength) {
      result.errors.push(
        `Query length exceeds maximum of ${this.maxQueryLength} characters`
      );
      result.isValid = false;
      return result;
    }

    // Normalize query for analysis
    const normalizedQuery = this.normalizeQuery(trimmedQuery);

    // Check for blocked keywords
    const blockedKeywordsFound = this.findBlockedKeywords(normalizedQuery);
    if (blockedKeywordsFound.length > 0) {
      result.errors.push(
        `Query contains blocked keywords: ${blockedKeywordsFound.join(", ")}`
      );
      result.isValid = false;
    }

    // Check if query starts with allowed keywords
    const startsWithAllowed = this.startsWithAllowedKeyword(normalizedQuery);
    if (!startsWithAllowed) {
      result.errors.push(
        `Query must start with one of: ${Array.from(this.allowedKeywords).join(
          ", "
        )}`
      );
      result.isValid = false;
    }

    // Check for potential SQL injection patterns
    const injectionPatterns = this.detectInjectionPatterns(normalizedQuery);
    if (injectionPatterns.length > 0) {
      result.errors.push("Query contains potential SQL injection patterns");
      result.isValid = false;
    }

    // Check for dangerous functions
    const dangerousFunctions = this.detectDangerousFunctions(normalizedQuery);
    if (dangerousFunctions.length > 0) {
      result.warnings.push(
        `Query contains potentially dangerous functions: ${dangerousFunctions.join(
          ", "
        )}`
      );
    }

    // Sanitize the query if valid
    if (result.isValid) {
      result.sanitizedQuery = this.sanitizeQuery(trimmedQuery);
    }

    logger.info("Query validation completed", {
      isValid: result.isValid,
      errorCount: result.errors.length,
      warningCount: result.warnings.length,
      queryLength: trimmedQuery.length,
    });

    return result;
  }

  private normalizeQuery(query: string): string {
    return query
      .replace(/\s+/g, " ") // Replace multiple whitespace with single space
      .replace(/--.*$/gm, "") // Remove SQL comments
      .replace(/\/\*[\s\S]*?\*\//g, "") // Remove multi-line comments
      .trim()
      .toUpperCase();
  }

  private findBlockedKeywords(normalizedQuery: string): string[] {
    const found: string[] = [];
    for (const keyword of this.blockedKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, "gi");
      if (regex.test(normalizedQuery)) {
        found.push(keyword);
      }
    }
    return found;
  }

  private startsWithAllowedKeyword(normalizedQuery: string): boolean {
    for (const keyword of this.allowedKeywords) {
      if (
        normalizedQuery.startsWith(keyword + " ") ||
        normalizedQuery === keyword
      ) {
        return true;
      }
    }
    return false;
  }

  private detectInjectionPatterns(normalizedQuery: string): string[] {
    const patterns = [
      /;\s*(DROP|DELETE|INSERT|UPDATE|CREATE|ALTER)/i,
      /UNION\s+SELECT/i,
      /OR\s+1\s*=\s*1/i,
      /AND\s+1\s*=\s*1/i,
      /'.*OR.*'/i,
      /\|\|/i, // String concatenation that might be used for injection
      /EXEC\s*\(/i,
      /xp_/i, // SQL Server extended procedures
    ];

    const found: string[] = [];
    patterns.forEach((pattern, index) => {
      if (pattern.test(normalizedQuery)) {
        found.push(`Pattern ${index + 1}`);
      }
    });

    return found;
  }

  private detectDangerousFunctions(normalizedQuery: string): string[] {
    const dangerousFunctions = [
      "pg_read_file",
      "pg_ls_dir",
      "pg_read_binary_file",
      "copy",
      "lo_import",
      "lo_export",
      "dblink",
      "pg_stat_file",
    ];

    const found: string[] = [];
    dangerousFunctions.forEach((func) => {
      const regex = new RegExp(`\\b${func}\\b`, "i");
      if (regex.test(normalizedQuery)) {
        found.push(func);
      }
    });

    return found;
  }

  private sanitizeQuery(query: string): string {
    // Basic sanitization - remove comments and normalize whitespace
    return query
      .replace(/--.*$/gm, "") // Remove SQL comments
      .replace(/\/\*[\s\S]*?\*\//g, "") // Remove multi-line comments
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();
  }

  // Additional method to check if a query is a simple SELECT
  isSimpleSelect(query: string): boolean {
    const normalized = this.normalizeQuery(query);
    return (
      normalized.startsWith("SELECT ") &&
      !normalized.includes(" UNION ") &&
      !normalized.includes(" INTO ") &&
      !normalized.includes(" FOR UPDATE") &&
      !normalized.includes(" FOR SHARE")
    );
  }
}

export const sqlValidator = new SQLValidator();
