import type { ChildProcessWithoutNullStreams } from "node:child_process"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-jsonrpc/node"
import type { Diagnostic as VSCodeDiagnostic } from "vscode-languageserver-types"

/**
 * Handle to an LSP server process
 */
export interface LSPServerHandle {
  /** The child process running the LSP server */
  process: ChildProcessWithoutNullStreams
  /** Optional initialization options to send to the LSP server */
  initialization?: Record<string, any>
}

/**
 * Mapping of file extensions to LSP language IDs
 */
const LANGUAGE_EXTENSIONS: Record<string, string> = {
  ".ts": "typescript",
  ".tsx": "typescriptreact",
  ".js": "javascript",
  ".jsx": "javascriptreact",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".mts": "typescript",
  ".cts": "typescript",
  ".py": "python",
  ".go": "go",
  ".rb": "ruby",
  ".rs": "rust",
  ".c": "c",
  ".cpp": "cpp",
  ".cs": "csharp",
  ".java": "java",
  ".zig": "zig",
  ".ex": "elixir",
  ".exs": "elixir",
  ".vue": "vue",
  ".svelte": "svelte",
}

/**
 * Client for communicating with an LSP (Language Server Protocol) server.
 * Handles file synchronization, diagnostics tracking, and LSP lifecycle.
 */
export class LSPClient {
  private connection: ReturnType<typeof createMessageConnection>
  private diagnostics = new Map<string, VSCodeDiagnostic[]>()
  private openFiles = new Map<string, number>()
  private diagnosticsWaiters = new Map<string, () => void>()

  constructor(
    public serverID: string,
    public root: string,
    private handle: LSPServerHandle,
  ) {
    this.connection = createMessageConnection(
      new StreamMessageReader(handle.process.stdout),
      new StreamMessageWriter(handle.process.stdin),
    )

    this.connection.onNotification(
      "textDocument/publishDiagnostics",
      (params: { uri: string; diagnostics: VSCodeDiagnostic[] }) => {
        const filePath = fileURLToPath(params.uri)
        this.diagnostics.set(filePath, params.diagnostics)

        const waiter = this.diagnosticsWaiters.get(filePath)
        if (waiter) {
          waiter()
          this.diagnosticsWaiters.delete(filePath)
        }
      },
    )

    this.connection.onRequest("window/workDoneProgress/create", () => null)
    this.connection.onRequest("workspace/configuration", async () => [handle.initialization ?? {}])

    this.connection.listen()
  }

  /**
   * Creates and initializes a new LSP client
   *
   * @param input - Configuration for creating the client
   * @param input.serverID - Unique identifier for the LSP server
   * @param input.handle - Handle to the spawned LSP server process
   * @param input.root - Root directory of the workspace
   * @returns Initialized LSP client or null on failure
   */
  static async create(input: {
    serverID: string
    handle: LSPServerHandle
    root: string
  }): Promise<LSPClient | null> {
    const client = new LSPClient(input.serverID, input.root, input.handle)
    const rootUri = pathToFileURL(input.root).href

    await client.connection.sendRequest("initialize", {
      rootUri,
      processId: input.handle.process.pid,
      workspaceFolders: [
        {
          name: "workspace",
          uri: rootUri,
        },
      ],
      initializationOptions: {
        ...input.handle.initialization,
      },
      capabilities: {
        window: {
          workDoneProgress: true,
        },
        workspace: {
          configuration: true,
        },
        textDocument: {
          synchronization: {
            didOpen: true,
            didChange: true,
          },
          publishDiagnostics: {
            versionSupport: true,
          },
        },
      },
    })

    await client.connection.sendNotification("initialized", {})

    if (input.handle.initialization) {
      await client.connection.sendNotification("workspace/didChangeConfiguration", {
        settings: input.handle.initialization,
      })
    }

    return client
  }

  /**
   * Opens a file in the LSP server and optionally waits for diagnostics.
   * If the file is already open, sends a didChange notification instead.
   *
   * @param filePath - Absolute path to the file to open
   * @param waitForDiagnostics - Whether to wait for diagnostics (default: true)
   */
  async openFile(filePath: string, waitForDiagnostics = true): Promise<void> {
    const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(filePath)
    const file = Bun.file(absolutePath)
    const text = await file.text()
    const extension = path.extname(absolutePath)
    const languageId = LANGUAGE_EXTENSIONS[extension] ?? "plaintext"
    const fileUri = pathToFileURL(absolutePath).href

    const version = this.openFiles.get(absolutePath)
    if (version !== undefined) {
      const next = version + 1
      this.openFiles.set(absolutePath, next)
      await this.connection.sendNotification("textDocument/didChange", {
        textDocument: {
          uri: fileUri,
          version: next,
        },
        contentChanges: [{ text }],
      })
    } else {
      this.diagnostics.delete(absolutePath)
      await this.connection.sendNotification("textDocument/didOpen", {
        textDocument: {
          uri: fileUri,
          languageId,
          version: 0,
          text,
        },
      })
      this.openFiles.set(absolutePath, 0)
    }

    if (waitForDiagnostics) {
      await this.waitForDiagnostics(absolutePath)
    }
  }

  /**
   * Waits for diagnostics to be published for a file, with a 3-second timeout
   *
   * @param filePath - Absolute path to the file
   * @returns Promise that resolves when diagnostics are received or timeout occurs
   */
  private waitForDiagnostics(filePath: string): Promise<void> {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        this.diagnosticsWaiters.delete(filePath)
        resolve()
      }, 3000)

      this.diagnosticsWaiters.set(filePath, () => {
        clearTimeout(timeout)
        resolve()
      })
    })
  }

  /**
   * Gets cached diagnostics for a file
   *
   * @param filePath - Absolute path to the file
   * @returns Array of diagnostics for the file
   */
  getDiagnostics(filePath: string): VSCodeDiagnostic[] {
    return this.diagnostics.get(filePath) ?? []
  }

  /**
   * Shuts down the LSP client and kills the server process
   */
  async shutdown(): Promise<void> {
    this.connection.end()
    this.connection.dispose()
    this.handle.process.kill()
  }
}
