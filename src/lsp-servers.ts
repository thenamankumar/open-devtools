import { spawn } from "node:child_process"
import path from "node:path"
import type { LSPServerHandle } from "./lsp-client.js"

/**
 * Configuration for an LSP server
 */
export interface LSPServerInfo {
  /** Unique identifier for the server */
  id: string
  /** File extensions supported by this server */
  extensions: string[]
  /** Function to find the workspace root for a file */
  root: (file: string) => Promise<string | undefined>
  /** Function to spawn the LSP server process */
  spawn: (root: string) => Promise<LSPServerHandle | undefined>
}

/**
 * Finds the nearest directory containing a file matching one of the given patterns.
 * Supports both exact filenames and glob patterns (e.g., "*.sln").
 *
 * @param patterns - Array of file patterns to search for (e.g., ["package.json", "*.sln"])
 * @param startDir - Directory to start searching from
 * @returns The directory path containing a matching file, or undefined if not found
 */
async function findNearestFile(patterns: string[], startDir: string): Promise<string | undefined> {
  let currentDir = startDir

  while (true) {
    for (const pattern of patterns) {
      // Check if pattern contains glob characters
      if (pattern.includes("*")) {
        try {
          const glob = new Bun.Glob(pattern)
          const entries = Array.from(glob.scanSync(currentDir))
          if (entries.length > 0) {
            return currentDir
          }
        } catch {
          // Ignore glob errors and continue
        }
      } else {
        // Exact filename match
        const candidate = path.join(currentDir, pattern)
        const exists = await Bun.file(candidate).exists()
        if (exists) {
          return currentDir
        }
      }
    }

    const parentDir = path.dirname(currentDir)
    if (parentDir === currentDir) {
      break
    }
    currentDir = parentDir
  }

  return undefined
}

const ESLintServer: LSPServerInfo = {
  id: "eslint",
  extensions: [".js", ".jsx", ".ts", ".tsx", ".vue", ".mjs", ".cjs"],
  root: async (file) => {
    return (
      (await findNearestFile(
        [
          "eslint.config.js",
          "eslint.config.mjs",
          "eslint.config.cjs",
          "eslint.config.ts",
          ".eslintrc.js",
          ".eslintrc.cjs",
          ".eslintrc.yaml",
          ".eslintrc.yml",
          ".eslintrc.json",
          "package.json",
        ],
        path.dirname(file),
      )) || path.dirname(file)
    )
  },
  spawn: async (root) => {
    const proc = spawn("bunx", ["vscode-eslint-language-server", "--stdio"], {
      cwd: root,
      env: {
        ...process.env,
        BUN_BE_BUN: "1",
      },
    })
    return { process: proc }
  },
}

const BiomeServer: LSPServerInfo = {
  id: "biome",
  extensions: [".js", ".jsx", ".ts", ".tsx", ".json", ".jsonc"],
  root: async (file) => {
    return (
      (await findNearestFile(["biome.json", "biome.jsonc"], path.dirname(file))) ||
      path.dirname(file)
    )
  },
  spawn: async (root) => {
    const proc = spawn("bunx", ["@biomejs/biome", "lsp-proxy"], {
      cwd: root,
      env: {
        ...process.env,
        BUN_BE_BUN: "1",
      },
    })
    return { process: proc }
  },
}

const TypescriptServer: LSPServerInfo = {
  id: "typescript",
  extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts"],
  root: async (file) => {
    return findNearestFile(["tsconfig.json", "package.json", "jsconfig.json"], path.dirname(file))
  },
  spawn: async (root) => {
    const proc = spawn("bunx", ["typescript-language-server", "--stdio"], {
      cwd: root,
      env: {
        ...process.env,
        BUN_BE_BUN: "1",
      },
    })
    return { process: proc }
  },
}

const PythonServer: LSPServerInfo = {
  id: "pyright",
  extensions: [".py", ".pyi"],
  root: async (file) => {
    return (
      (await findNearestFile(
        ["pyproject.toml", "requirements.txt", "setup.py"],
        path.dirname(file),
      )) || path.dirname(file)
    )
  },
  spawn: async (root) => {
    if (!Bun.which("pyright-langserver")) {
      return undefined
    }
    const proc = spawn("pyright-langserver", ["--stdio"], {
      cwd: root,
    })
    return { process: proc }
  },
}

const GoServer: LSPServerInfo = {
  id: "gopls",
  extensions: [".go"],
  root: async (file) => {
    const workRoot = await findNearestFile(["go.work"], path.dirname(file))
    if (workRoot) {
      return workRoot
    }
    return (await findNearestFile(["go.mod"], path.dirname(file))) || path.dirname(file)
  },
  spawn: async (root) => {
    if (!Bun.which("gopls")) {
      return undefined
    }
    const proc = spawn("gopls", [], {
      cwd: root,
    })
    return { process: proc }
  },
}

const RubyServer: LSPServerInfo = {
  id: "ruby-lsp",
  extensions: [".rb", ".rake"],
  root: async (file) => {
    return (await findNearestFile(["Gemfile"], path.dirname(file))) || path.dirname(file)
  },
  spawn: async (root) => {
    if (!Bun.which("ruby-lsp")) {
      return undefined
    }
    const proc = spawn("ruby-lsp", [], {
      cwd: root,
    })
    return { process: proc }
  },
}

const RustServer: LSPServerInfo = {
  id: "rust-analyzer",
  extensions: [".rs"],
  root: async (file) => {
    return (await findNearestFile(["Cargo.toml"], path.dirname(file))) || path.dirname(file)
  },
  spawn: async (root) => {
    if (!Bun.which("rust-analyzer")) {
      return undefined
    }
    const proc = spawn("rust-analyzer", [], {
      cwd: root,
    })
    return { process: proc }
  },
}

const CSharpServer: LSPServerInfo = {
  id: "omnisharp",
  extensions: [".cs"],
  root: async (file) => {
    return (await findNearestFile(["*.sln", "*.csproj"], path.dirname(file))) || path.dirname(file)
  },
  spawn: async (root) => {
    if (!Bun.which("omnisharp")) {
      return undefined
    }
    const proc = spawn("omnisharp", ["-lsp"], {
      cwd: root,
    })
    return { process: proc }
  },
}

const JavaServer: LSPServerInfo = {
  id: "jdtls",
  extensions: [".java"],
  root: async (file) => {
    return (
      (await findNearestFile(["pom.xml", "build.gradle"], path.dirname(file))) || path.dirname(file)
    )
  },
  spawn: async (root) => {
    if (!Bun.which("jdtls")) {
      return undefined
    }
    const proc = spawn("jdtls", [], {
      cwd: root,
    })
    return { process: proc }
  },
}

export const LSPServers: LSPServerInfo[] = [
  ESLintServer,
  BiomeServer,
  TypescriptServer,
  PythonServer,
  GoServer,
  RubyServer,
  RustServer,
  CSharpServer,
  JavaServer,
]
