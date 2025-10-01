import { z } from "zod"

/**
 * Schema for LSP server configuration
 */
export const LSPServerConfigSchema = z.object({
  disabled: z.boolean().optional(),
  command: z.array(z.string()).optional(),
  extensions: z.array(z.string()).optional(),
  env: z.record(z.string()).optional(),
  initialization: z.record(z.any()).optional(),
})

/**
 * Schema for formatter configuration
 */
export const FormatterConfigSchema = z.object({
  disabled: z.boolean().optional(),
  command: z.array(z.string()).optional(),
  extensions: z.array(z.string()).optional(),
  environment: z.record(z.string()).optional(),
})

/**
 * Schema for the entire LSP configuration from environment
 */
export const LSPConfigSchema = z.record(LSPServerConfigSchema)

/**
 * Schema for the entire formatter configuration from environment
 */
export const FormatterEnvConfigSchema = z.record(FormatterConfigSchema)

export type LSPServerConfig = z.infer<typeof LSPServerConfigSchema>
export type FormatterConfig = z.infer<typeof FormatterConfigSchema>
export type LSPConfig = z.infer<typeof LSPConfigSchema>
export type FormatterEnvConfig = z.infer<typeof FormatterEnvConfigSchema>

/**
 * Parses and validates LSP configuration from environment variable
 *
 * @param envVar - Environment variable value (JSON string)
 * @returns Parsed and validated configuration object
 */
export function parseLSPConfig(envVar: string = "{}"): LSPConfig {
  try {
    const parsed = JSON.parse(envVar)
    return LSPConfigSchema.parse(parsed)
  } catch (error) {
    console.error("Failed to parse OPEN_DEVTOOLS_LSP_CONFIG:", error)
    return {}
  }
}

/**
 * Parses and validates formatter configuration from environment variable
 *
 * @param envVar - Environment variable value (JSON string)
 * @returns Parsed and validated configuration object
 */
export function parseFormatterConfig(envVar: string = "{}"): FormatterEnvConfig {
  try {
    const parsed = JSON.parse(envVar)
    return FormatterEnvConfigSchema.parse(parsed)
  } catch (error) {
    console.error("Failed to parse OPEN_DEVTOOLS_FORMATTER_CONFIG:", error)
    return {}
  }
}
