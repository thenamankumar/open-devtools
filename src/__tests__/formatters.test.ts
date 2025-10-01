import { describe, expect, it } from "vitest"
import { formatters } from "../formatters"

describe("Formatters", () => {
  it("should export an array of formatters", () => {
    expect(Array.isArray(formatters)).toBe(true)
    expect(formatters.length).toBeGreaterThan(0)
  })

  it("should have Prettier formatter configured", () => {
    const prettier = formatters.find((f) => f.name === "prettier")
    expect(prettier).toBeDefined()
    expect(prettier?.extensions).toContain(".ts")
    expect(prettier?.extensions).toContain(".js")
    expect(prettier?.extensions).toContain(".json")
    expect(prettier?.command).toContain("prettier")
  })

  it("should have Biome formatter configured", () => {
    const biome = formatters.find((f) => f.name === "biome")
    expect(biome).toBeDefined()
    expect(biome?.extensions).toContain(".ts")
    expect(biome?.extensions).toContain(".js")
    expect(biome?.command).toContain("@biomejs/biome")
  })

  it("should have gofmt formatter configured", () => {
    const gofmt = formatters.find((f) => f.name === "gofmt")
    expect(gofmt).toBeDefined()
    expect(gofmt?.extensions).toContain(".go")
    expect(gofmt?.command).toContain("gofmt")
  })

  it("should have ruff formatter configured", () => {
    const ruff = formatters.find((f) => f.name === "ruff")
    expect(ruff).toBeDefined()
    expect(ruff?.extensions).toContain(".py")
    expect(ruff?.command).toContain("ruff")
  })

  it("should have rubocop formatter configured", () => {
    const rubocop = formatters.find((f) => f.name === "rubocop")
    expect(rubocop).toBeDefined()
    expect(rubocop?.extensions).toContain(".rb")
    expect(rubocop?.command).toContain("rubocop")
  })

  it("should have clang-format formatter configured", () => {
    const clang = formatters.find((f) => f.name === "clang-format")
    expect(clang).toBeDefined()
    expect(clang?.extensions).toContain(".c")
    expect(clang?.extensions).toContain(".cpp")
    expect(clang?.command).toContain("clang-format")
  })

  it("all formatters should have required properties", () => {
    formatters.forEach((formatter) => {
      expect(formatter.name).toBeDefined()
      expect(typeof formatter.name).toBe("string")
      expect(Array.isArray(formatter.command)).toBe(true)
      expect(formatter.command.length).toBeGreaterThan(0)
      expect(Array.isArray(formatter.extensions)).toBe(true)
      expect(formatter.extensions.length).toBeGreaterThan(0)
      expect(typeof formatter.enabled).toBe("function")
    })
  })

  it("all file extensions should start with a dot", () => {
    formatters.forEach((formatter) => {
      formatter.extensions.forEach((ext) => {
        expect(ext.startsWith(".")).toBe(true)
      })
    })
  })

  it("formatter names should be unique", () => {
    const names = formatters.map((f) => f.name)
    const uniqueNames = new Set(names)
    expect(names.length).toBe(uniqueNames.size)
  })

  it("all formatters should have $FILE placeholder in command", () => {
    formatters.forEach((formatter) => {
      const hasPlaceholder = formatter.command.some((arg) => arg.includes("$FILE"))
      expect(hasPlaceholder).toBe(true)
    })
  })

  it("should support command with environment variables", () => {
    const prettier = formatters.find((f) => f.name === "prettier")
    expect(prettier?.environment).toBeDefined()
    expect(prettier?.environment?.BUN_BE_BUN).toBe("1")
  })

  it("should have zig formatter configured", () => {
    const zig = formatters.find((f) => f.name === "zig")
    expect(zig).toBeDefined()
    expect(zig?.extensions).toContain(".zig")
    expect(zig?.command).toContain("zig")
  })

  it("should have mix formatter configured for Elixir", () => {
    const mix = formatters.find((f) => f.name === "mix")
    expect(mix).toBeDefined()
    expect(mix?.extensions).toContain(".ex")
    expect(mix?.extensions).toContain(".exs")
    expect(mix?.command).toContain("mix")
  })

  it("should have ktlint formatter configured for Kotlin", () => {
    const ktlint = formatters.find((f) => f.name === "ktlint")
    expect(ktlint).toBeDefined()
    expect(ktlint?.extensions).toContain(".kt")
    expect(ktlint?.command).toContain("ktlint")
  })
})
