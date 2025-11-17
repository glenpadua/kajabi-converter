"use client"

import { useCallback, useEffect, useState } from "react"
import copy from "copy-to-clipboard"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { useForm } from "react-hook-form"
import slugify from "slugify"

import { FileUploadSection } from "@/components/FileUploadSection"
import { ConversionForm } from "@/components/ConversionForm"
import { ConversionOutput } from "@/components/ConversionOutput"
import { formSchema, type FormValues } from "@/components/types"
import { convertDocxToKajabi, type ConversionResult } from "@/lib/converter"
import { buildBlogPostingSchema } from "@/lib/schema"
import { buildCtaBlock, buildActionItems, parseListInput } from "@/lib/conversion-utils"

const now = new Date()
const defaultDate = format(now, "yyyy-MM-dd'T'HH:mm")

export default function Home() {
  const [docBuffer, setDocBuffer] = useState<ArrayBuffer | null>(null)
  const [selectedFile, setSelectedFile] = useState<string>("")
  const [conversion, setConversion] = useState<ConversionResult | null>(null)
  const [finalHtml, setFinalHtml] = useState<string>("")
  const [schemaJson, setSchemaJson] = useState<string>("")
  const [isConverting, setIsConverting] = useState(false)
  const [diagnostics, setDiagnostics] = useState<string[]>([])
  const [actionItems, setActionItems] = useState<string[]>([])
  const [slugDirty, setSlugDirty] = useState(false)
  const [permalinkDirty, setPermalinkDirty] = useState(false)
  const [copiedItem, setCopiedItem] = useState<"html" | "schema" | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      headline: "",
      slug: "",
      siteBaseUrl: "https://www.greaserelease.co",
      permalink: "https://www.greaserelease.co/blog/draft-post",
      shortDescription: "",
      articleSection: "Music Marketing",
      keywords: "music marketing, kajabi, docx converter",
      datePublished: defaultDate,
      dateModified: defaultDate,
      authorName: "GreaseRelease",
      authorUrl: "https://www.greaserelease.co",
      publisherName: "GreaseRelease",
      publisherLogo:
        "https://kajabi-storefronts-production.kajabi-cdn.com/kajabi-storefronts-production/themes/3114391/settings_images/BtLwnseSSNy4zaLl61Cq_Grease_Release_Logo_Final_Stacked_Logo.png",
      heroImages: "",
      ctaHeadline:
        "We at GreaseRelease, have a bunch of curators on our network who are looking for new & exciting music to push on their massive playlists. If you make music and want to reach a wider audience, check out our",
      ctaBody:
        " and get a chance to reach millions of listeners! Submit your tracks now!",
      ctaButtonLabel: "submission platform",
      ctaButtonUrl: "https://www.greaserelease.co/music-submission",
      brandColor: "#2c3e50",
      accentColor: "#576ced",
      faqEnabled: true,
      includeToc: true,
    },
  })

  const headlineValue = form.watch("headline")
  const slugValue = form.watch("slug")
  const baseUrlValue = form.watch("siteBaseUrl")

  useEffect(() => {
    if (slugDirty) return
    const nextSlug = slugify(headlineValue ?? "", {
      lower: true,
      strict: true,
      trim: true,
    })
    form.setValue("slug", nextSlug, { shouldDirty: false })
  }, [headlineValue, slugDirty, form])

  useEffect(() => {
    if (permalinkDirty) return
    const safeBase = (baseUrlValue ?? "").replace(/\/$/, "")
    const slugSegment = slugValue || "draft-post"
    form.setValue("permalink", `${safeBase}/blog/${slugSegment}`, {
      shouldDirty: false,
    })
  }, [slugValue, baseUrlValue, permalinkDirty, form])

  const resetOutputs = () => {
    setConversion(null)
    setFinalHtml("")
    setSchemaJson("")
    setDiagnostics([])
    setActionItems([])
  }

  const handleFilePick = useCallback(async (file: File | undefined) => {
    if (!file) return
    if (!file.name.endsWith(".docx")) {
      setDiagnostics(["Please upload a .docx file exported from Google Docs."])
      return
    }
    const buffer = await file.arrayBuffer()
    setDocBuffer(buffer)
    setSelectedFile(file.name)
    resetOutputs()
  }, [])

  const onDrop = useCallback(
    async (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      const file = event.dataTransfer.files?.[0]
      if (file) {
        await handleFilePick(file)
      }
    },
    [handleFilePick]
  )

  const handleClear = () => {
    setDocBuffer(null)
    setSelectedFile("")
    resetOutputs()
  }

  const onSubmit = form.handleSubmit(async (values: FormValues) => {
    if (!docBuffer) {
      setDiagnostics(["Upload a docx to kick things off."])
      return
    }

    setIsConverting(true)
    try {
      const conversionResult = await convertDocxToKajabi(
        docBuffer,
        {
          bodyColor: values.brandColor,
          accentColor: values.accentColor,
        },
        values.includeToc
      )
      setConversion(conversionResult)

      const keywords = values.keywords
        .split(",")
        .map((token: string) => token.trim())
        .filter(Boolean)
      const heroImages = parseListInput(values.heroImages)

      const schemaPayload = buildBlogPostingSchema(
        {
          headline: values.headline,
          description: values.shortDescription,
          articleSection: values.articleSection,
          keywords,
          permalink: values.permalink,
          slug: values.slug,
          authorName: values.authorName,
          authorUrl: values.authorUrl,
          publisherName: values.publisherName,
          publisherLogo: values.publisherLogo,
          heroImages,
          datePublished: values.datePublished,
          dateModified: values.dateModified,
          language: "en",
        },
        {
          wordCount: conversionResult.wordCount,
          faqEntries: values.faqEnabled ? conversionResult.faqEntries : [],
        }
      )

      const ctaBlock = buildCtaBlock(values)

      const combinedHtml = [conversionResult.bodyHtml, ctaBlock]
        .filter(Boolean)
        .join("\n\n")

      setFinalHtml(combinedHtml)
      setSchemaJson(schemaPayload)
      setDiagnostics(conversionResult.warnings)
      setActionItems(buildActionItems(values, conversionResult))
    } catch (error) {
      console.error(error)
      setDiagnostics([
        "Failed to convert the document. Double-check the docx export.",
      ])
    } finally {
      setIsConverting(false)
    }
  })

  const handleCopy = (value: string, type: "html" | "schema") => {
    if (!value) return
    copy(value)
    setCopiedItem(type)
    setTimeout(() => setCopiedItem(null), 2000)
  }

  const handleDownload = () => {
    if (!finalHtml) return
    const blob = new Blob([finalHtml], { type: "text/html" })
    const href = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = href
    link.download = `${form.getValues("slug") || "kajabi-export"}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(href)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            Kajabi converter
          </p>
          <h1 className="font-semibold text-3xl">
            DOCX → Kajabi converter with schema + TOC support
          </h1>
          <p className="text-muted-foreground">
            Drop in a Google Docs export, set your metadata, and copy the exact
            markup Kajabi expects—including placeholder images, TOC anchors, and
            JSON-LD.
          </p>
        </header>

        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <div className="flex flex-col gap-6">
            <FileUploadSection
              selectedFile={selectedFile}
              docBuffer={docBuffer}
              onFilePick={handleFilePick}
              onClear={handleClear}
              onDrop={onDrop}
            />

            <ConversionForm
              form={form}
              isConverting={isConverting}
              docBuffer={docBuffer}
              onSubmit={onSubmit}
              onSlugFocus={() => setSlugDirty(true)}
              onPermalinkFocus={() => setPermalinkDirty(true)}
            />
          </div>

          <ConversionOutput
            finalHtml={finalHtml}
            schemaJson={schemaJson}
            conversion={conversion}
            actionItems={actionItems}
            diagnostics={diagnostics}
            onCopy={handleCopy}
            onDownload={handleDownload}
            copiedItem={copiedItem}
          />
        </div>
      </div>
    </div>
  )
}
