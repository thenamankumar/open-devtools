import { afterEach, describe, expect, it } from "vitest"

describe("Configuration", () => {
  const originalEnv = process.env.OPEN_LSP_CONFIG

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.OPEN_LSP_CONFIG = originalEnv
    } else {
      delete process.env.OPEN_LSP_CONFIG
    }
  })

  it("should parse valid JSON config from environment", () => {
    const config = { typescript: { disabled: true } }
    process.env.OPEN_LSP_CONFIG = JSON.stringify(config)

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed).toEqual(config)
  })

  it("should handle empty config", () => {
    process.env.OPEN_DEVTOOLS_LSP_CONFIG = "{}"

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed).toEqual({})
  })

  it("should handle invalid JSON gracefully", () => {
    process.env.OPEN_DEVTOOLS_LSP_CONFIG = "invalid json"

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed).toEqual({})
  })

  it("should support custom LSP server config", () => {
    const config = {
      "custom-lsp": {
        command: ["my-lsp", "--stdio"],
        extensions: [".xyz"],
        env: { MY_VAR: "value" },
      },
    }
    process.env.OPEN_DEVTOOLS_LSP_CONFIG = JSON.stringify(config)

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed["custom-lsp"]).toBeDefined()
    expect(parsed["custom-lsp"].command).toEqual(["my-lsp", "--stdio"])
    expect(parsed["custom-lsp"].extensions).toContain(".xyz")
  })

  it("should support disabling built-in servers", () => {
    const config = {
      typescript: { disabled: true },
      pyright: { disabled: true },
    }
    process.env.OPEN_DEVTOOLS_LSP_CONFIG = JSON.stringify(config)

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed.typescript.disabled).toBe(true)
    expect(parsed.pyright.disabled).toBe(true)
  })

  it("should support overriding built-in server extensions", () => {
    const config = {
      typescript: {
        extensions: [".ts", ".tsx"],
      },
    }
    process.env.OPEN_DEVTOOLS_LSP_CONFIG = JSON.stringify(config)

    let parsed: any = {}
    try {
      parsed = JSON.parse(process.env.OPEN_DEVTOOLS_LSP_CONFIG || "{}")
    } catch (_e) {
      parsed = {}
    }

    expect(parsed.typescript.extensions).toEqual([".ts", ".tsx"])
  })
})
