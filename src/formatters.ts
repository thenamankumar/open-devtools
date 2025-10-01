import path from "node:path"

/**
 * Configuration for a code formatter
 */
export interface FormatterInfo {
  /** Unique name of the formatter */
  name: string
  /** Command array with $FILE placeholder for the file to format */
  command: string[]
  /** Optional environment variables to set when running the formatter */
  environment?: Record<string, string>
  /** File extensions supported by this formatter */
  extensions: string[]
  /** Function to check if formatter is available and enabled */
  enabled: () => Promise<boolean>
}

/**
 * Searches up the directory tree for a file with the given name
 *
 * @param filename - Name of the file to search for
 * @param startDir - Directory to start searching from
 * @returns Path to the found file, or null if not found
 */
async function findUp(filename: string, startDir: string): Promise<string | null> {
  let currentDir = startDir

  while (true) {
    const candidate = path.join(currentDir, filename)
    const exists = await Bun.file(candidate).exists()
    if (exists) {
      return candidate
    }

    const parentDir = path.dirname(currentDir)
    if (parentDir === currentDir) {
      break
    }
    currentDir = parentDir
  }

  return null
}

const prettier: FormatterInfo = {
  name: "prettier",
  command: ["bunx", "prettier", "--write", "$FILE"],
  environment: {
    BUN_BE_BUN: "1",
  },
  extensions: [
    ".js",
    ".jsx",
    ".mjs",
    ".cjs",
    ".ts",
    ".tsx",
    ".mts",
    ".cts",
    ".html",
    ".htm",
    ".css",
    ".scss",
    ".sass",
    ".less",
    ".vue",
    ".svelte",
    ".json",
    ".jsonc",
    ".yaml",
    ".yml",
    ".toml",
    ".xml",
    ".md",
    ".mdx",
    ".graphql",
    ".gql",
  ],
  enabled: async () => {
    const packageJson = await findUp("package.json", process.cwd())
    if (!packageJson) {
      return false
    }
    const json = await Bun.file(packageJson).json()
    return !!(json.dependencies?.prettier || json.devDependencies?.prettier)
  },
}

const biome: FormatterInfo = {
  name: "biome",
  command: ["bunx", "@biomejs/biome", "format", "--write", "$FILE"],
  environment: {
    BUN_BE_BUN: "1",
  },
  extensions: [
    ".js",
    ".jsx",
    ".mjs",
    ".cjs",
    ".ts",
    ".tsx",
    ".mts",
    ".cts",
    ".html",
    ".htm",
    ".css",
    ".scss",
    ".sass",
    ".less",
    ".vue",
    ".svelte",
    ".json",
    ".jsonc",
    ".yaml",
    ".yml",
    ".toml",
    ".xml",
    ".md",
    ".mdx",
    ".graphql",
    ".gql",
  ],
  enabled: async () => {
    const configs = ["biome.json", "biome.jsonc"]
    for (const config of configs) {
      const found = await findUp(config, process.cwd())
      if (found) {
        return true
      }
    }
    return false
  },
}

const gofmt: FormatterInfo = {
  name: "gofmt",
  command: ["gofmt", "-w", "$FILE"],
  extensions: [".go"],
  enabled: async () => {
    return Bun.which("gofmt") !== null
  },
}

const mix: FormatterInfo = {
  name: "mix",
  command: ["mix", "format", "$FILE"],
  extensions: [".ex", ".exs", ".eex", ".heex", ".leex", ".neex", ".sface"],
  enabled: async () => {
    return Bun.which("mix") !== null
  },
}

const zig: FormatterInfo = {
  name: "zig",
  command: ["zig", "fmt", "$FILE"],
  extensions: [".zig", ".zon"],
  enabled: async () => {
    return Bun.which("zig") !== null
  },
}

const clang: FormatterInfo = {
  name: "clang-format",
  command: ["clang-format", "-i", "$FILE"],
  extensions: [
    ".c",
    ".cc",
    ".cpp",
    ".cxx",
    ".c++",
    ".h",
    ".hh",
    ".hpp",
    ".hxx",
    ".h++",
    ".ino",
    ".C",
    ".H",
  ],
  enabled: async () => {
    const found = await findUp(".clang-format", process.cwd())
    return found !== null
  },
}

const ktlint: FormatterInfo = {
  name: "ktlint",
  command: ["ktlint", "-F", "$FILE"],
  extensions: [".kt", ".kts"],
  enabled: async () => {
    return Bun.which("ktlint") !== null
  },
}

const ruff: FormatterInfo = {
  name: "ruff",
  command: ["ruff", "format", "$FILE"],
  extensions: [".py", ".pyi"],
  enabled: async () => {
    if (!Bun.which("ruff")) {
      return false
    }
    const configs = ["pyproject.toml", "ruff.toml", ".ruff.toml"]
    for (const config of configs) {
      const found = await findUp(config, process.cwd())
      if (found) {
        if (config === "pyproject.toml") {
          const content = await Bun.file(found).text()
          if (content.includes("[tool.ruff]")) {
            return true
          }
        } else {
          return true
        }
      }
    }
    return false
  },
}

const rubocop: FormatterInfo = {
  name: "rubocop",
  command: ["rubocop", "--autocorrect", "$FILE"],
  extensions: [".rb", ".rake", ".gemspec", ".ru"],
  enabled: async () => {
    return Bun.which("rubocop") !== null
  },
}

const standardrb: FormatterInfo = {
  name: "standardrb",
  command: ["standardrb", "--fix", "$FILE"],
  extensions: [".rb", ".rake", ".gemspec", ".ru"],
  enabled: async () => {
    return Bun.which("standardrb") !== null
  },
}

const htmlbeautifier: FormatterInfo = {
  name: "htmlbeautifier",
  command: ["htmlbeautifier", "$FILE"],
  extensions: [".erb", ".html.erb"],
  enabled: async () => {
    return Bun.which("htmlbeautifier") !== null
  },
}

export const formatters: FormatterInfo[] = [
  prettier,
  biome,
  gofmt,
  mix,
  zig,
  clang,
  ktlint,
  ruff,
  rubocop,
  standardrb,
  htmlbeautifier,
]
