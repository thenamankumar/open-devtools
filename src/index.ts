#!/usr/bin/env bun
import { spawn } from "node:child_process"
import path from "node:path"
import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js"
import { parseFormatterConfig, parseLSPConfig } from "./config.js"
import { type FormatterInfo, formatters } from "./formatters.js"
import { LSPClient, type LSPServerHandle } from "./lsp-client.js"
import { type LSPServerInfo, LSPServers } from "./lsp-servers.js"

const LSP_CONFIG_ENV = process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}"
const FORMATTER_CONFIG_ENV = process.env.OPEN_DEVTOOLS_FORMATTER_CONFIG || "{}"

const lspConfig = parseLSPConfig(LSP_CONFIG_ENV)
const formatterConfig = parseFormatterConfig(FORMATTER_CONFIG_ENV)

const server = new Server(
  {
    name: "open-devtools",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
)

const lspClients = new Map<string, LSPClient>()
const pendingClients = new Map<string, Promise<LSPClient | null>>()
const configuredServers: LSPServerInfo[] = [...LSPServers]
const configuredFormatters: FormatterInfo[] = [...formatters]

for (const [name, config] of Object.entries(lspConfig)) {
  if (config.disabled) {
    const index = configuredServers.findIndex((s) => s.id === name)
    if (index !== -1) {
      configuredServers.splice(index, 1)
    }
    continue
  }

  const existingIndex = configuredServers.findIndex((s) => s.id === name)
  if (existingIndex !== -1) {
    const existing = configuredServers[existingIndex]
    if (config.command) {
      const cmd = config.command
      configuredServers[existingIndex] = {
        ...existing,
        extensions: config.extensions || existing.extensions,
        spawn: async (root: string): Promise<LSPServerHandle | undefined> => {
          const proc = spawn(cmd[0], cmd.slice(1), {
            cwd: root,
            env: {
              ...process.env,
              ...config.env,
            },
          })
          return {
            process: proc,
            initialization: config.initialization,
          }
        },
      }
    } else {
      configuredServers[existingIndex] = {
        ...existing,
        extensions: config.extensions || existing.extensions,
      }
    }
  } else if (config.command) {
    const cmd = config.command
    configuredServers.push({
      id: name,
      extensions: config.extensions || [],
      root: async (file: string) => {
        return path.dirname(file)
      },
      spawn: async (root: string): Promise<LSPServerHandle | undefined> => {
        const proc = spawn(cmd[0], cmd.slice(1), {
          cwd: root,
          env: {
            ...process.env,
            ...config.env,
          },
        })
        return {
          process: proc,
          initialization: config.initialization,
        }
      },
    })
  }
}

for (const [name, config] of Object.entries(formatterConfig)) {
  if (config.disabled) {
    const index = configuredFormatters.findIndex((f) => f.name === name)
    if (index !== -1) {
      configuredFormatters.splice(index, 1)
    }
    continue
  }

  const existingIndex = configuredFormatters.findIndex((f) => f.name === name)
  if (existingIndex !== -1) {
    const existing = configuredFormatters[existingIndex]
    configuredFormatters[existingIndex] = {
      ...existing,
      command: config.command || existing.command,
      extensions: config.extensions || existing.extensions,
      environment: config.environment || existing.environment,
      enabled: config.command ? async () => true : existing.enabled,
    }
  } else {
    configuredFormatters.push({
      name,
      command: config.command || [],
      extensions: config.extensions || [],
      environment: config.environment,
      enabled: async () => true,
    })
  }
}

/**
 * Gets or creates an LSP client for the given file path.
 * Handles concurrent requests by caching pending client creation promises.
 *
 * @param filePath - Absolute path to the file
 * @returns LSP client instance or null if no server is available
 */
async function getOrCreateLSPClient(filePath: string): Promise<LSPClient | null> {
  const ext = path.extname(filePath)
  const serverInfo = configuredServers.find((s) => s.extensions.includes(ext))

  if (!serverInfo) {
    return null
  }

  const root = await serverInfo.root(filePath)
  if (!root) {
    return null
  }

  const clientKey = `${serverInfo.id}:${root}`

  // Return existing client if available
  const existingClient = lspClients.get(clientKey)
  if (existingClient) {
    return existingClient
  }

  // Wait for pending client creation if in progress
  const pendingClient = pendingClients.get(clientKey)
  if (pendingClient) {
    return pendingClient
  }

  // Create new client
  const clientPromise = (async () => {
    try {
      const handle = await serverInfo.spawn(root)
      if (!handle) {
        return null
      }

      const client = await LSPClient.create({
        serverID: serverInfo.id,
        handle,
        root,
      })

      if (client) {
        lspClients.set(clientKey, client)

        // Handle process lifecycle
        handle.process.on("exit", () => {
          lspClients.delete(clientKey)
        })
        handle.process.on("error", () => {
          lspClients.delete(clientKey)
        })
      }

      return client
    } finally {
      pendingClients.delete(clientKey)
    }
  })()

  pendingClients.set(clientKey, clientPromise)
  return clientPromise
}

async function getFormatter(filePath: string) {
  const ext = path.extname(filePath)
  for (const formatter of configuredFormatters) {
    if (formatter.extensions.includes(ext)) {
      const enabled = await formatter.enabled()
      if (enabled) {
        return formatter
      }
    }
  }
  return null
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_diagnostics",
        description:
          "Get LSP diagnostics (errors, warnings, info) for a file. Automatically starts the appropriate language server if needed.",
        inputSchema: {
          type: "object",
          properties: {
            filePath: {
              type: "string",
              description: "Absolute path to the file to get diagnostics for",
            },
          },
          required: ["filePath"],
        },
      },
      {
        name: "format_file",
        description:
          "Format a file using the appropriate formatter (prettier, biome, gofmt, ruff, etc.). Automatically detects the formatter based on file extension and project configuration.",
        inputSchema: {
          type: "object",
          properties: {
            filePath: {
              type: "string",
              description: "Absolute path to the file to format",
            },
          },
          required: ["filePath"],
        },
      },
      {
        name: "lint_file",
        description:
          "Lint a file and get linting diagnostics. Note: Some formatters also perform linting (e.g., ruff, rubocop). If a dedicated linter is not available, this will return an informational message.",
        inputSchema: {
          type: "object",
          properties: {
            filePath: {
              type: "string",
              description: "Absolute path to the file to lint",
            },
          },
          required: ["filePath"],
        },
      },
    ],
  }
})

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "get_diagnostics") {
    const args = request.params.arguments as {
      filePath: string
    }

    try {
      const client = await getOrCreateLSPClient(args.filePath)
      if (!client) {
        return {
          content: [
            {
              type: "text",
              text: `No LSP server available for file: ${args.filePath}`,
            },
          ],
        }
      }

      await client.openFile(args.filePath, true)

      const diagnostics = client.getDiagnostics(args.filePath)

      if (diagnostics.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No diagnostics found for ${args.filePath}`,
            },
          ],
        }
      }

      const formatted = diagnostics.map((d) => {
        const severityMap: Record<number, string> = {
          1: "ERROR",
          2: "WARN",
          3: "INFO",
          4: "HINT",
        }
        const severity = severityMap[d.severity || 1]
        const line = d.range.start.line + 1
        const col = d.range.start.character + 1
        return `${severity} [${line}:${col}] ${d.message}`
      })

      return {
        content: [
          {
            type: "text",
            text: `Diagnostics for ${args.filePath}:\n\n${formatted.join("\n")}`,
          },
        ],
      }
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error getting diagnostics for ${args.filePath}: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      }
    }
  }

  if (request.params.name === "format_file") {
    const args = request.params.arguments as { filePath: string }
    const formatter = await getFormatter(args.filePath)

    if (!formatter) {
      return {
        content: [
          {
            type: "text",
            text: `No formatter available for file: ${args.filePath}`,
          },
        ],
      }
    }

    try {
      const command = formatter.command.map((x) => x.replace("$FILE", args.filePath))
      const proc = Bun.spawn({
        cmd: command,
        cwd: path.dirname(args.filePath),
        env: { ...process.env, ...formatter.environment },
        stdout: "pipe",
        stderr: "pipe",
      })

      const [stdout, stderr] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
      ])

      const exitCode = await proc.exited

      if (exitCode === 0) {
        return {
          content: [
            {
              type: "text",
              text: `Successfully formatted ${args.filePath} using ${formatter.name}`,
            },
          ],
        }
      }

      return {
        content: [
          {
            type: "text",
            text: `Failed to format ${args.filePath} using ${formatter.name}\nExit code: ${exitCode}\nStderr: ${stderr}\nStdout: ${stdout}`,
          },
        ],
        isError: true,
      }
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error formatting ${args.filePath}: ${error}`,
          },
        ],
        isError: true,
      }
    }
  }

  if (request.params.name === "lint_file") {
    return {
      content: [
        {
          type: "text",
          text: `Linting is typically handled by LSP servers (e.g., ESLint for JavaScript/TypeScript via get_diagnostics tool). Some formatters like ruff and rubocop also perform linting during formatting. For dedicated linting, please use the get_diagnostics tool.`,
        },
      ],
    }
  }

  throw new Error(`Unknown tool: ${request.params.name}`)
})

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})
