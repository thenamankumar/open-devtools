# Agent Guide for open-devtools

## Project Overview

**open-devtools** is an MCP (Model Context Protocol) server that provides LSP diagnostics, linting, and code formatting capabilities to AI coding assistants. It supports 9 LSP servers and 11 formatters across 40+ file extensions.

## Commands

### Development
```bash
bun run dev              # Run the server in development mode
```

### Testing
```bash
bun test                 # Run all tests
bun run test:watch       # Run tests in watch mode
bun run test:coverage    # Run tests with coverage report
```

### Type Checking
```bash
bun run typecheck        # Run TypeScript type checking
```

### Publishing
```bash
npm publish --access public    # Publish to npm (prepublishOnly will run typecheck and tests automatically)
```

## Code Style & Conventions

### TypeScript
- Use explicit types for function parameters and return values
- Prefer `interface` for public APIs, `type` for unions and complex types
- Use `async/await` over raw Promises
- Always handle errors with try/catch blocks

### Naming Conventions
- **Files**: kebab-case (e.g., `lsp-client.ts`, `lsp-servers.ts`)
- **Interfaces**: PascalCase with descriptive names (e.g., `LSPServerInfo`, `FormatterInfo`)
- **Functions**: camelCase, descriptive verb-noun pairs (e.g., `getOrCreateLSPClient`, `findNearestFile`)
- **Constants**: SCREAMING_SNAKE_CASE for environment variables (e.g., `LSP_CONFIG_ENV`)

### Error Handling
- Always wrap external operations (file I/O, process spawning) in try/catch
- Return meaningful error messages to users
- Use `isError: true` in MCP tool responses for failures
- Log errors to stderr for debugging

### Testing
- Test files: `*.test.ts` in `src/__tests__/` directory
- Use Vitest as the test framework
- Mock external dependencies (file system, child processes, network)
- Aim for 100% code coverage
- Test both happy paths and error cases

## Project Structure

```
src/
├── __tests__/           # Test files
│   ├── config.test.ts
│   ├── formatters.test.ts
│   └── lsp-servers.test.ts
├── formatters.ts        # Formatter configurations (Prettier, Biome, etc.)
├── index.ts            # Main MCP server entry point
├── lsp-client.ts       # LSP client wrapper
└── lsp-servers.ts      # LSP server configurations
```

## Key Concepts

### LSP Servers
- Each LSP server is defined in `lsp-servers.ts` with:
  - `id`: Unique identifier
  - `extensions`: Supported file extensions
  - `root`: Function to find project root
  - `spawn`: Function to spawn the language server process

### Formatters
- Each formatter is defined in `formatters.ts` with:
  - `name`: Formatter name
  - `command`: Command array with `$FILE` placeholder
  - `extensions`: Supported file extensions
  - `enabled`: Async function to check if formatter is available
  - `environment`: Optional environment variables

### Configuration
- LSP servers: `OPEN_DEVTOOLS_LSP_CONFIG` environment variable (JSON)
- Formatters: `OPEN_DEVTOOLS_FORMATTER_CONFIG` environment variable (JSON)
- Configuration can disable, override, or add new servers/formatters

## Common Tasks

### Adding a New LSP Server
1. Add server configuration to `LSPServers` array in `lsp-servers.ts`
2. Define supported extensions
3. Implement `root` function to find project root
4. Implement `spawn` function to start the server
5. Add tests in `__tests__/lsp-servers.test.ts`

### Adding a New Formatter
1. Add formatter configuration to `formatters` array in `formatters.ts`
2. Define command with `$FILE` placeholder
3. Define supported extensions
4. Implement `enabled` check for availability
5. Add tests in `__tests__/formatters.test.ts`

### Testing Guidelines
- Mock `Bun.file()`, `Bun.which()`, and `Bun.spawn()` for unit tests
- Mock `child_process.spawn` for LSP server tests
- Test configuration parsing and validation
- Test error handling and edge cases
- Verify tool responses match expected schema

## Dependencies

### Runtime
- **@modelcontextprotocol/sdk**: MCP protocol implementation
- **vscode-jsonrpc**: JSON-RPC for LSP communication
- **vscode-languageserver-types**: LSP type definitions
- **zod**: Schema validation

### Development
- **vitest**: Testing framework
- **typescript**: Type checking
- **@types/bun**: Bun runtime types
- **@types/node**: Node.js types

## Notes for AI Assistants

- Always run `bun run typecheck` and `bun test` before completing tasks
- Follow the existing code patterns and conventions
- Add tests for new features or bug fixes
- Update this file when adding new commands or changing conventions
- Check for Windows compatibility when dealing with file paths
- Use `fileURLToPath` and `pathToFileURL` for URI conversions
