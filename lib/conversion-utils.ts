import type { ConversionResult } from "./converter"
import type { FormValues } from "@/components/types"

export const parseListInput = (value?: string) =>
  value
    ? value
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    : []

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

export const buildCtaBlock = (values: FormValues) => {
  if (
    !values.ctaHeadline &&
    !values.ctaBody &&
    !(values.ctaButtonLabel && values.ctaButtonUrl)
  ) {
    return ""
  }

  // Build the content parts to match sample-1.html format
  const parts: string[] = []
  
  // Opening text: headline (if exists) + part of body before link
  // For now, we'll use headline as opening and body as closing, with link in middle
  const openingText = values.ctaHeadline || ""
  const closingText = values.ctaBody || ""
  
  if (openingText) {
    parts.push(`<i><span style="font-weight: 400;">${escapeHtml(openingText)}</span></i>`)
  }

  // Link in the middle (styled like sample: underlined span wrapper, blue link, italic text)
  if (values.ctaButtonLabel && values.ctaButtonUrl) {
    const linkText = values.ctaButtonLabel
    parts.push(
      `<span style="text-decoration: underline; color: #3498db;"><a href="${values.ctaButtonUrl}" style="color: #3498db;"> <i><span style="font-weight: 400;">${escapeHtml(linkText)}</span></i></a></span>`
    )
  }

  // Closing text (body text after link)
  if (closingText) {
    parts.push(`<i><span style="font-weight: 400;">${escapeHtml(closingText)}</span></i>`)
  }
  
  // Single paragraph with all content
  return `<p style="text-align: center;">${parts.join("")}</p>`
}

export const buildActionItems = (values: FormValues, conversion?: ConversionResult) => {
  const items: string[] = []

  if (conversion?.imagePlaceholders.length) {
    conversion.imagePlaceholders.forEach((placeholder) => {
      items.push(
        `Upload ${placeholder.label} (alt: ${placeholder.altText}) inside Kajabi's media manager.`
      )
    })
  }

  if (!values.heroImages?.trim()) {
    items.push("Add hero image URLs for schema.org image property.")
  }

  if (
    values.faqEnabled &&
    conversion &&
    conversion.faqEntries.length === 0
  ) {
    items.push(
      'Tag FAQ questions with "FAQ:" in the doc if you want the FAQ schema to populate.'
    )
  }

  if (
    !values.ctaHeadline &&
    !values.ctaBody &&
    !(values.ctaButtonLabel && values.ctaButtonUrl)
  ) {
    items.push("Add CTA copy or remove the CTA block before publishing.")
  }

  return items
}

