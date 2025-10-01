# Contributing to open-devtools

Thank you for your interest in contributing to open-devtools! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository at https://github.com/thenamankumar/open-devtools
2. Clone your fork: `git clone https://github.com/YOUR-USERNAME/open-devtools.git`
3. Install dependencies: `bun install`
4. Create a new branch: `git checkout -b feature/your-feature-name`

## Development Setup

### Prerequisites

- [Bun](https://bun.sh) - JavaScript runtime and package manager
- Git

### Installation

```bash
# Clone your fork
git clone https://github.com/YOUR-USERNAME/open-devtools.git
cd open-devtools

# Install dependencies
bun install

# Run tests
bun test

# Run typecheck
bun run typecheck
```

## Making Changes

### Code Style

- Use TypeScript for all new code
- Follow existing code formatting patterns
- Run `bun run typecheck` to ensure type safety
- Ensure all tests pass before submitting

### Testing

- Write tests for new features in `src/__tests__/`
- Follow existing test patterns
- Ensure all tests pass: `bun test`
- Aim for good test coverage

### Commit Messages

Use clear, descriptive commit messages:

```
feat: add support for Svelte language server
fix: resolve ESLint initialization issue
docs: update configuration examples
test: add tests for custom formatters
```

## Adding New LSP Servers

To add a new LSP server:

1. Add the server definition to `src/lsp-servers.ts`:

```typescript
const NewServer: LSPServerInfo = {
  id: "new-server",
  extensions: [".ext"],
  root: async (file) => {
    return findNearestFile(["config-file"], path.dirname(file))
  },
  spawn: async (root) => {
    const proc = spawn("server-command", ["--stdio"], { cwd: root })
    return { process: proc }
  },
}
```

2. Add the server to the `LSPServers` array
3. Add tests in `src/__tests__/lsp-servers.test.ts`
4. Update README.md with the new server information

## Adding New Formatters

To add a new formatter:

1. Add the formatter definition to `src/formatters.ts`:

```typescript
const newFormatter: FormatterInfo = {
  name: "new-formatter",
  command: ["formatter-cmd", "$FILE"],
  extensions: [".ext"],
  enabled: async () => {
    return Bun.which("formatter-cmd") !== null
  },
}
```

2. Add the formatter to the `formatters` array
3. Add tests in `src/__tests__/formatters.test.ts`
4. Update README.md with the new formatter information

## Submitting Changes

1. Ensure all tests pass: `bun test`
2. Ensure typecheck passes: `bun run typecheck`
3. Commit your changes with a clear message
4. Push to your fork: `git push origin feature/your-feature-name`
5. Open a Pull Request at https://github.com/thenamankumar/open-devtools/pulls

### Pull Request Guidelines

- Provide a clear description of the changes
- Reference any related issues
- Include test results
- Update documentation as needed
- Ensure CI checks pass

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on the code, not the person
- Help others learn and grow

## Questions?

- Open an issue: https://github.com/thenamankumar/open-devtools/issues
- Start a discussion: https://github.com/thenamankumar/open-devtools/discussions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
