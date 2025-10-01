import { describe, expect, it } from "vitest"
import { LSPServers } from "../lsp-servers"

describe("LSPServers", () => {
  it("should export an array of LSP servers", () => {
    expect(Array.isArray(LSPServers)).toBe(true)
    expect(LSPServers.length).toBeGreaterThan(0)
  })

  it("should have ESLint server configured", () => {
    const eslintServer = LSPServers.find((s) => s.id === "eslint")
    expect(eslintServer).toBeDefined()
    expect(eslintServer?.extensions).toContain(".js")
    expect(eslintServer?.extensions).toContain(".ts")
    expect(eslintServer?.extensions).toContain(".jsx")
    expect(eslintServer?.extensions).toContain(".tsx")
  })

  it("should have Biome server configured", () => {
    const biomeServer = LSPServers.find((s) => s.id === "biome")
    expect(biomeServer).toBeDefined()
    expect(biomeServer?.extensions).toContain(".ts")
    expect(biomeServer?.extensions).toContain(".tsx")
    expect(biomeServer?.extensions).toContain(".js")
    expect(biomeServer?.extensions).toContain(".json")
  })

  it("should have TypeScript server configured", () => {
    const tsServer = LSPServers.find((s) => s.id === "typescript")
    expect(tsServer).toBeDefined()
    expect(tsServer?.extensions).toContain(".ts")
    expect(tsServer?.extensions).toContain(".tsx")
    expect(tsServer?.extensions).toContain(".js")
  })

  it("should have Python server configured", () => {
    const pyServer = LSPServers.find((s) => s.id === "pyright")
    expect(pyServer).toBeDefined()
    expect(pyServer?.extensions).toContain(".py")
  })

  it("should have Go server configured", () => {
    const goServer = LSPServers.find((s) => s.id === "gopls")
    expect(goServer).toBeDefined()
    expect(goServer?.extensions).toContain(".go")
  })

  it("should have Ruby server configured", () => {
    const rubyServer = LSPServers.find((s) => s.id === "ruby-lsp")
    expect(rubyServer).toBeDefined()
    expect(rubyServer?.extensions).toContain(".rb")
  })

  it("should have Rust server configured", () => {
    const rustServer = LSPServers.find((s) => s.id === "rust-analyzer")
    expect(rustServer).toBeDefined()
    expect(rustServer?.extensions).toContain(".rs")
  })

  it("all servers should have required properties", () => {
    LSPServers.forEach((server) => {
      expect(server.id).toBeDefined()
      expect(typeof server.id).toBe("string")
      expect(Array.isArray(server.extensions)).toBe(true)
      expect(server.extensions.length).toBeGreaterThan(0)
      expect(typeof server.root).toBe("function")
      expect(typeof server.spawn).toBe("function")
    })
  })

  it("all file extensions should start with a dot", () => {
    LSPServers.forEach((server) => {
      server.extensions.forEach((ext) => {
        expect(ext.startsWith(".")).toBe(true)
      })
    })
  })

  it("server IDs should be unique", () => {
    const ids = LSPServers.map((s) => s.id)
    const uniqueIds = new Set(ids)
    expect(ids.length).toBe(uniqueIds.size)
  })
})
