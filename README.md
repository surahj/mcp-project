# Database Query Assistant

A natural language database query assistant built with **Next.js**, **OpenRouter**, and **Model Context Protocol (MCP)**. Users can ask questions in plain English and get answers from your PostgreSQL database.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │    │   MCP Server    │    │   PostgreSQL    │
│                 │    │  (Standalone)   │    │   Database      │
│  - Frontend UI  │────│  - query_db     │────│                 │
│  - API Routes   │    │  - SQL Validator│    │                 │
│  - MCP Client   │    │  - Auth Layer   │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │
        │ HTTPS
        ▼
┌─────────────────┐
│   OpenRouter    │
│   (LLM API)     │
└─────────────────┘
```

## 🚀 Features

- **Natural Language Queries**: Ask questions like "Show me top 5 products this week"
- **Secure SQL Validation**: Only allows safe SELECT queries, blocks dangerous operations
- **MCP Protocol**: Secure communication between LLM and database
- **Real-time Chat Interface**: Modern UI for seamless interaction
- **Comprehensive Logging**: Full audit trail of all queries and responses
- **Docker Support**: Easy deployment with containers
- **Health Monitoring**: Built-in health checks and monitoring

## 📁 Project Structure

```
mcp-project/
├── apps/
│   ├── web/                    # Next.js frontend application
│   └── mcp-server/            # Standalone MCP server
├── packages/
│   ├── shared-types/          # Shared TypeScript types
│   └── mcp-protocol/          # MCP protocol implementations
├── database/
│   └── init/                  # Database schema and sample data
├── docker-compose.yml         # Full stack setup
└── README.md
```

## 🛠️ Technology Stack

| Component            | Technology              | Purpose                     |
| -------------------- | ----------------------- | --------------------------- |
| **Frontend**         | Next.js 14 + TypeScript | User interface & API routes |
| **MCP Client**       | Custom HTTP client      | Bridge to MCP server        |
| **MCP Server**       | Node.js + Express       | Database query microservice |
| **Database**         | PostgreSQL              | Data storage                |
| **LLM**              | OpenRouter API          | Natural language processing |
| **Containerization** | Docker                  | Deployment consistency      |

## 🏃‍♂️ Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- OpenRouter API key

### 1. Clone and Setup

```bash
git clone <repository-url>
cd mcp-project
npm install
```

### 2. Environment Configuration

Copy the environment example files:

```bash
# MCP Server
cp apps/mcp-server/env.example apps/mcp-server/.env

# Web App (when ready)
cp apps/web/.env.example apps/web/.env
```

Edit the `.env` files with your configuration:

```env
# Required: OpenRouter API key
OPENROUTER_API_KEY=your_openrouter_api_key

# Database credentials (for production)
DB_HOST=your_db_host
DB_PASSWORD=your_secure_password
API_KEY=your_secure_api_key
```

### 3. Start with Docker Compose

```bash
# Start database and MCP server
docker-compose up postgres mcp-server

# Or start everything (when web app is ready)
docker-compose --profile full-stack up
```

### 4. Development Mode

```bash
# Terminal 1: Start database
docker-compose up postgres

# Terminal 2: Start MCP server
cd apps/mcp-server
npm run dev

# Terminal 3: Start web app (when ready)
cd apps/web
npm run dev
```

## 🔧 API Endpoints

### MCP Server (Port 3001)

- `GET /health` - Health check
- `GET /tools` - List available tools
- `POST /tools/query_database` - Execute database query

### Example Query

```bash
curl -X POST http://localhost:3001/tools/query_database \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "arguments": {
      "query": "SELECT name, price FROM products ORDER BY price DESC LIMIT 5"
    }
  }'
```

## 🔒 Security Features

- **SQL Injection Protection**: Comprehensive query validation
- **Read-Only Access**: Only SELECT queries allowed
- **API Key Authentication**: Secure access to MCP server
- **Query Timeouts**: Prevents long-running queries
- **Row Limits**: Configurable maximum result size
- **Audit Logging**: Full query and response logging

## 📊 Sample Database

The project includes a sample e-commerce database with:

- **Users**: Customer information
- **Products**: Product catalog with categories
- **Orders**: Order history and status
- **Analytics Views**: Pre-built reporting views

### Example Queries You Can Ask

- "Show me the top 5 best-selling products"
- "What was our revenue last month?"
- "Which customers have spent the most?"
- "How many orders are pending?"
- "What's the average order value?"

## 🏗️ Development

### Building Components

```bash
# Build all packages
npm run build

# Build specific package
cd apps/mcp-server && npm run build
cd apps/web && npm run build
```

### Testing

```bash
# Run all tests
npm run test

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🚀 Deployment

### Production Deployment

1. **Database**: Deploy PostgreSQL (AWS RDS, Supabase, etc.)
2. **MCP Server**: Deploy container to cloud provider
3. **Web App**: Deploy to Vercel or containerized platform

### Environment Variables

```env
# Production settings
NODE_ENV=production
DB_SSL=true
API_KEY=secure_random_api_key
ALLOWED_ORIGINS=https://yourdomain.com
```

## 🔍 Monitoring

- **Health Checks**: `/health` endpoint for monitoring
- **Logs**: Structured JSON logging with Winston
- **Metrics**: Database connection pool stats
- **Error Tracking**: Comprehensive error logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Use GitHub issues for bug reports
- **Discussions**: Use GitHub discussions for questions

---

**Status**: ✅ MCP Server Complete | 🚧 Frontend In Progress | 📋 Full Integration Pending
