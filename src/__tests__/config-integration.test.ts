import { describe, expect, it } from "vitest"
import { parseFormatterConfig, parseLSPConfig } from "../config"

describe("Configuration Integration", () => {
  describe("LSP Configuration", () => {
    it("should parse valid LSP config with disabled server", () => {
      const config = parseLSPConfig('{"typescript":{"disabled":true}}')
      expect(config.typescript?.disabled).toBe(true)
    })

    it("should parse LSP config with custom command", () => {
      const config = parseLSPConfig(
        '{"my-lsp":{"command":["my-lsp","--stdio"],"extensions":[".mylang"]}}',
      )
      expect(config["my-lsp"]?.command).toEqual(["my-lsp", "--stdio"])
      expect(config["my-lsp"]?.extensions).toEqual([".mylang"])
    })

    it("should parse LSP config with environment variables", () => {
      const config = parseLSPConfig('{"eslint":{"env":{"NODE_ENV":"development"}}}')
      expect(config.eslint?.env).toEqual({ NODE_ENV: "development" })
    })

    it("should parse LSP config with initialization options", () => {
      const config = parseLSPConfig(
        '{"typescript":{"initialization":{"preferences":{"importModuleSpecifier":"relative"}}}}',
      )
      expect(config.typescript?.initialization).toEqual({
        preferences: { importModuleSpecifier: "relative" },
      })
    })

    it("should parse LSP config overriding extensions", () => {
      const config = parseLSPConfig('{"biome":{"extensions":[".ts",".tsx",".js"]}}')
      expect(config.biome?.extensions).toEqual([".ts", ".tsx", ".js"])
    })

    it("should handle multiple server configurations", () => {
      const config = parseLSPConfig(
        '{"typescript":{"disabled":true},"pyright":{"disabled":true},"eslint":{"env":{"DEBUG":"true"}}}',
      )
      expect(config.typescript?.disabled).toBe(true)
      expect(config.pyright?.disabled).toBe(true)
      expect(config.eslint?.env?.DEBUG).toBe("true")
    })

    it("should return empty object for invalid JSON", () => {
      const config = parseLSPConfig("invalid json")
      expect(config).toEqual({})
    })

    it("should return empty object for malformed config", () => {
      const config = parseLSPConfig('{"typescript":"not-an-object"}')
      expect(config).toEqual({})
    })

    it("should parse config with all fields", () => {
      const config = parseLSPConfig(
        '{"custom":{"disabled":false,"command":["cmd"],"extensions":[".ext"],"env":{"KEY":"value"},"initialization":{"opt":"val"}}}',
      )
      expect(config.custom?.disabled).toBe(false)
      expect(config.custom?.command).toEqual(["cmd"])
      expect(config.custom?.extensions).toEqual([".ext"])
      expect(config.custom?.env).toEqual({ KEY: "value" })
      expect(config.custom?.initialization).toEqual({ opt: "val" })
    })
  })

  describe("Formatter Configuration", () => {
    it("should parse valid formatter config with disabled formatter", () => {
      const config = parseFormatterConfig('{"prettier":{"disabled":true}}')
      expect(config.prettier?.disabled).toBe(true)
    })

    it("should parse formatter config with custom command", () => {
      const config = parseFormatterConfig(
        '{"stylua":{"command":["stylua","$FILE"],"extensions":[".lua"]}}',
      )
      expect(config.stylua?.command).toEqual(["stylua", "$FILE"])
      expect(config.stylua?.extensions).toEqual([".lua"])
    })

    it("should parse formatter config with environment variables", () => {
      const config = parseFormatterConfig('{"prettier":{"environment":{"NODE_ENV":"production"}}}')
      expect(config.prettier?.environment).toEqual({ NODE_ENV: "production" })
    })

    it("should parse formatter config overriding extensions", () => {
      const config = parseFormatterConfig('{"prettier":{"extensions":[".js",".ts"]}}')
      expect(config.prettier?.extensions).toEqual([".js", ".ts"])
    })

    it("should handle multiple formatter configurations", () => {
      const config = parseFormatterConfig(
        '{"prettier":{"disabled":true},"biome":{"extensions":[".ts",".tsx"]}}',
      )
      expect(config.prettier?.disabled).toBe(true)
      expect(config.biome?.extensions).toEqual([".ts", ".tsx"])
    })

    it("should return empty object for invalid JSON", () => {
      const config = parseFormatterConfig("invalid json")
      expect(config).toEqual({})
    })

    it("should return empty object for malformed config", () => {
      const config = parseFormatterConfig('{"prettier":"not-an-object"}')
      expect(config).toEqual({})
    })

    it("should parse config with all fields", () => {
      const config = parseFormatterConfig(
        '{"custom":{"disabled":false,"command":["fmt","$FILE"],"extensions":[".ext"],"environment":{"KEY":"value"}}}',
      )
      expect(config.custom?.disabled).toBe(false)
      expect(config.custom?.command).toEqual(["fmt", "$FILE"])
      expect(config.custom?.extensions).toEqual([".ext"])
      expect(config.custom?.environment).toEqual({ KEY: "value" })
    })
  })

  describe("Real-world Configuration Examples", () => {
    it("should parse disable TypeScript config", () => {
      const config = parseLSPConfig('{"typescript":{"disabled":true}}')
      expect(config.typescript?.disabled).toBe(true)
    })

    it("should parse Biome specific extensions config", () => {
      const config = parseLSPConfig('{"biome":{"extensions":[".ts",".tsx"]}}')
      expect(config.biome?.extensions).toEqual([".ts", ".tsx"])
    })

    it("should parse custom Lua LSP config", () => {
      const config = parseLSPConfig(
        '{"lua-lsp":{"command":["lua-language-server","--stdio"],"extensions":[".lua"]}}',
      )
      expect(config["lua-lsp"]?.command).toEqual(["lua-language-server", "--stdio"])
      expect(config["lua-lsp"]?.extensions).toEqual([".lua"])
    })

    it("should parse custom stylua formatter config", () => {
      const config = parseFormatterConfig(
        '{"stylua":{"command":["stylua","$FILE"],"extensions":[".lua"]}}',
      )
      expect(config.stylua?.command).toEqual(["stylua", "$FILE"])
      expect(config.stylua?.extensions).toEqual([".lua"])
    })

    it("should parse ESLint with environment config", () => {
      const config = parseLSPConfig('{"eslint":{"env":{"NODE_ENV":"development"}}}')
      expect(config.eslint?.env).toEqual({ NODE_ENV: "development" })
    })
  })

  describe("Edge Cases", () => {
    it("should handle empty string as input", () => {
      const lspConfig = parseLSPConfig("")
      const formatterConfig = parseFormatterConfig("")
      expect(lspConfig).toEqual({})
      expect(formatterConfig).toEqual({})
    })

    it("should handle undefined as input", () => {
      const lspConfig = parseLSPConfig(undefined as any)
      const formatterConfig = parseFormatterConfig(undefined as any)
      expect(lspConfig).toEqual({})
      expect(formatterConfig).toEqual({})
    })

    it("should handle empty object", () => {
      const lspConfig = parseLSPConfig("{}")
      const formatterConfig = parseFormatterConfig("{}")
      expect(lspConfig).toEqual({})
      expect(formatterConfig).toEqual({})
    })

    it("should ignore unknown fields", () => {
      const config = parseLSPConfig('{"server":{"disabled":true,"unknownField":"value"}}')
      expect(config.server?.disabled).toBe(true)
    })
  })
})
