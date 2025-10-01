import path from "node:path"
import { describe, expect, it } from "vitest"

describe("Index module", () => {
  it("should extract file extension correctly using path.extname", () => {
    expect(path.extname("/test/file.ts")).toBe(".ts")
    expect(path.extname("/test/file.jsx")).toBe(".jsx")
    expect(path.extname("/test/Makefile")).toBe("")
    expect(path.extname("/test/file.test.ts")).toBe(".ts")
  })

  it("should handle paths without extension", () => {
    expect(path.extname("README")).toBe("")
    expect(path.extname("/path/to/README")).toBe("")
  })

  it("should handle hidden files", () => {
    expect(path.extname(".gitignore")).toBe("")
    expect(path.extname(".eslintrc.json")).toBe(".json")
  })
})
