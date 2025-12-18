import { z } from "zod"

export const formSchema = z.object({
  headline: z.string().min(3, "Headline is required"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and dashes"),
  siteBaseUrl: z.string().url("Enter the full site URL"),
  permalink: z.string().url("Enter the canonical blog URL"),
  datePublished: z.string(),
  dateModified: z.string(),
  authorName: z.string().min(1, "Author name is required"),
  authorUrl: z.string().url("Author URL must be valid"),
  publisherName: z.string().min(1, "Publisher is required"),
  publisherLogo: z.string().url("Publisher logo must be a valid URL"),
  ctaHeadline: z.string().default(""),
  ctaBody: z.string().default(""),
  ctaButtonLabel: z.string().default(""),
  ctaButtonUrl: z
    .string()
    .url("Use a full CTA URL (https://...)")
    .or(z.literal(""))
    .default(""),
  brandColor: z
    .string()
    .regex(/^#(?:[0-9a-fA-F]{3}){1,2}$/, "Use a valid hex color")
    .default("#2c3e50"),
  accentColor: z
    .string()
    .regex(/^#(?:[0-9a-fA-F]{3}){1,2}$/, "Use a valid hex color")
    .default("#576ced"),
  includeToc: z.boolean().default(true),
})

export type FormValues = z.input<typeof formSchema>

