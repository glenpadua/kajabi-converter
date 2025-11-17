import type { FaqEntry } from "@/lib/converter"

export interface SchemaInput {
  headline: string
  description: string
  articleSection: string
  keywords: string[]
  permalink: string
  slug?: string
  authorName: string
  authorUrl: string
  publisherName: string
  publisherLogo: string
  heroImages: string[]
  datePublished: string
  dateModified: string
  language?: string
}

export interface SchemaExtras {
  wordCount: number
  faqEntries?: FaqEntry[]
}

const titleCase = (value: string) =>
  value
    .split(/[\s-]+/)
    .map((token) => token.charAt(0).toUpperCase() + token.slice(1))
    .join(" ")

const buildBreadcrumbs = (url: URL, headline: string) => {
  const items: Array<Record<string, unknown>> = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${url.origin}/`,
    },
  ]

  const segments = url.pathname.split("/").filter(Boolean)
  let current = ""
  segments.forEach((segment, index) => {
    current += `/${segment}`
    const isLast = index === segments.length - 1
    items.push({
      "@type": "ListItem",
      position: index + 2,
      name: isLast ? headline : titleCase(segment.replace(/-/g, " ")),
      item: `${url.origin}${current}`,
    })
  })

  return {
    "@type": "BreadcrumbList",
    itemListElement: items,
  }
}

export const buildBlogPostingSchema = (
  input: SchemaInput,
  extras: SchemaExtras
) => {
  const permalinkUrl = new URL(input.permalink)
  const heroImages =
    input.heroImages.length > 0 ? input.heroImages : [input.publisherLogo]

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${input.permalink}#blog`,
    inLanguage: input.language ?? "en",
    headline: input.headline,
    description: input.description,
    articleSection: input.articleSection,
    keywords: input.keywords,
    datePublished: new Date(input.datePublished).toISOString(),
    dateModified: new Date(input.dateModified).toISOString(),
    wordCount: extras.wordCount,
    isAccessibleForFree: true,
    url: input.permalink,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.permalink,
    },
    author: {
      "@type": "Organization",
      name: input.authorName,
      url: input.authorUrl,
      logo: {
        "@type": "ImageObject",
        url: input.publisherLogo,
      },
    },
    publisher: {
      "@type": "Organization",
      name: input.publisherName,
      logo: {
        "@type": "ImageObject",
        url: input.publisherLogo,
      },
    },
    image: {
      "@type": "ImageObject",
      url: heroImages,
    },
    breadcrumb: buildBreadcrumbs(permalinkUrl, input.headline),
    speakable: {
      "@type": "SpeakableSpecification",
      xpath: ["/html/head/title", "/html/body//h2"],
    },
  }

  if (extras.faqEntries && extras.faqEntries.length > 0) {
    schema.mainEntity = {
      "@type": "FAQPage",
      mainEntity: extras.faqEntries.map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: entry.answerHtml,
        },
      })),
    }
  }

  return JSON.stringify(schema, null, 2)
}

