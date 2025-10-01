# open-devtools Package Guide

## Overview

`open-devtools` is a unified MCP (Model Context Protocol) server that provides comprehensive developer tooling capabilities to AI coding assistants.

## Package Structure

```
open-devtools/
├── src/
│   ├── __tests__/           # Test files
│   │   ├── config.test.ts
│   │   ├── formatters.test.ts
│   │   └── lsp-servers.test.ts
│   ├── index.ts             # Main MCP server
│   ├── lsp-client.ts        # LSP client implementation
│   ├── lsp-servers.ts       # LSP server configurations
│   └── formatters.ts        # Formatter configurations
├── LICENSE                  # MIT License
├── README.md               # Main documentation
├── CONTRIBUTING.md         # Contribution guidelines
├── package.json            # Package metadata
├── tsconfig.json           # TypeScript configuration
├── vitest.config.ts        # Test configuration
├── .gitignore              # Git ignore rules
└── .npmignore              # NPM publish ignore rules
```

## Core Components

### 1. LSP Client (`lsp-client.ts`)

Manages communication with Language Server Protocol servers:
- Creates and maintains connections to LSP servers
- Handles diagnostics notifications
- Manages file open/change events
- Provides diagnostic retrieval

### 2. LSP Servers (`lsp-servers.ts`)

Defines 9 built-in LSP server configurations:
- ESLint
- Biome
- TypeScript
- Python (Pyright)
- Go (gopls)
- Ruby (ruby-lsp)
- Rust (rust-analyzer)
- C# (OmniSharp)
- Java (JDTLS)

### 3. Formatters (`formatters.ts`)

Defines 11 built-in formatter configurations:
- Prettier
- Biome
- gofmt
- mix format (Elixir)
- zig fmt
- clang-format (C/C++)
- ktlint (Kotlin)
- ruff (Python)
- rubocop (Ruby)
- standardrb (Ruby)
- htmlbeautifier (ERB/HTML)

### 4. Main Server (`index.ts`)

The MCP server that:
- Exposes 3 tools: `get_diagnostics`, `format_file`, `lint_file`
- Manages LSP client instances
- Handles configuration merging
- Routes tool calls to appropriate handlers

## Configuration System

### Environment Variables

- `OPEN_DEVTOOLS_LSP_CONFIG` - JSON configuration for LSP servers
- `OPEN_DEVTOOLS_FORMATTER_CONFIG` - JSON configuration for formatters

### Configuration Options

Both LSP servers and formatters support:
- **Disabling** built-in tools
- **Overriding** commands and extensions
- **Adding** custom tools
- **Environment variables** for tool execution

## Publishing Workflow

1. **Test**: `bun test` - Run all unit tests
2. **Typecheck**: `bun run typecheck` - Verify TypeScript types
3. **Publish**: `bun publish` - Publish to npm

The `prepublishOnly` script automatically runs tests and typecheck before publishing.

## npm Package

### Installation Methods

Users can install and use the package via:

```bash
# Direct execution via npx
npx -y open-devtools

# Global installation
npm install -g open-devtools
open-devtools

# Local installation
npm install open-devtools
```

### Bin Entry Point

The package defines a binary entry point in `package.json`:

```json
"bin": {
  "open-devtools": "./src/index.ts"
}
```

This allows execution via `npx open-devtools` or as a command after global installation.

## MCP Integration

### Claude Desktop

Configuration file: `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)

```json
{
  "mcpServers": {
    "open-devtools": {
      "command": "npx",
      "args": ["-y", "open-devtools"]
    }
  }
}
```

### Cline (VS Code Extension)

Similar configuration in Cline's MCP settings.

### Amp

Configuration file: `~/.config/amp/settings.json`

```json
{
  "amp.mcpServers": {
    "open-devtools": {
      "command": "npx",
      "args": ["-y", "open-devtools"]
    }
  }
}
```

## Tools Provided

### 1. get_diagnostics

**Purpose**: Retrieve LSP diagnostics for a file

**Input Schema**:
```typescript
{
  filePath: string        // Absolute path
  waitForDiagnostics?: boolean  // Wait for server (default: true)
}
```

**Output**: Formatted diagnostics with severity, line, column, and message

**Language Servers Used**: ESLint, Biome, TypeScript, Pyright, gopls, etc.

### 2. format_file

**Purpose**: Format a file using the appropriate formatter

**Input Schema**:
```typescript
{
  filePath: string  // Absolute path
}
```

**Output**: Success/failure message

**Formatters Used**: Prettier, Biome, gofmt, ruff, clang-format, etc.

### 3. lint_file

**Purpose**: Provide linting information

**Output**: Informational message directing to `get_diagnostics` for LSP-based linting

## Version History

- **0.1.0** - Initial release with merged LSP and formatter functionality, ESLint support

## Maintainer

Naman Kumar ([@thenamankumar](https://github.com/thenamankumar))

## Repository

- **GitHub**: https://github.com/thenamankumar/open-devtools
- **npm**: https://www.npmjs.com/package/open-devtools
- **Issues**: https://github.com/thenamankumar/open-devtools/issues
- **License**: MIT
