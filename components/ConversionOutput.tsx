"use client"

import { useMemo } from "react"
import { Copy, FileDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import type { ConversionResult } from "@/lib/converter"

interface ConversionOutputProps {
  finalHtml: string
  schemaJson: string
  conversion: ConversionResult | null
  actionItems: string[]
  diagnostics: string[]
  onCopy: (value: string, type: "html" | "schema") => void
  onDownload: () => void
  copiedItem: "html" | "schema" | null
}

export function ConversionOutput({
  finalHtml,
  schemaJson,
  conversion,
  actionItems,
  diagnostics,
  onCopy,
  onDownload,
  copiedItem,
}: ConversionOutputProps) {
  const previewContent = useMemo(
    () => ({ __html: finalHtml || "<p>Converted output will render here.</p>" }),
    [finalHtml]
  )

  return (
    <section className="space-y-6 rounded-2xl border bg-card p-5 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Conversion output</h2>
          <p className="text-sm text-muted-foreground">
            Copy the HTML into Kajabi and paste the schema inside the SEO tab.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopy(finalHtml, "html")}
            disabled={!finalHtml}
          >
            <Copy className="mr-1.5 size-4" />
            {copiedItem === "html" ? "Copied!" : "Copy HTML"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopy(schemaJson, "schema")}
            disabled={!schemaJson}
          >
            <Copy className="mr-1.5 size-4" />
            {copiedItem === "schema" ? "Copied!" : "Copy schema"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onDownload}
            disabled={!finalHtml}
          >
            <FileDown className="mr-1.5 size-4" />
            Download HTML
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-background/50 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="font-medium">Live preview</p>
            <span className="text-xs text-muted-foreground">
              Word count: {conversion?.wordCount ?? 0}
            </span>
          </div>
          <Separator className="my-2" />
          <div
            className="prose prose-sm max-w-none space-y-3 text-sm max-h-[260px] overflow-y-auto pr-2"
            dangerouslySetInnerHTML={previewContent}
          />
        </div>
        <div className="rounded-xl border bg-background/50 p-4 flex flex-col gap-3">
          <p className="font-medium">Kajabi HTML</p>
          <Separator className="my-2" />
          <Textarea
            value={finalHtml}
            readOnly
            rows={10}
            className="min-h-[220px] max-h-[320px]"
          />
        </div>
      </div>

      <div className="rounded-xl border bg-background/50 p-4 flex flex-col gap-3">
        <p className="font-medium">Schema JSON-LD</p>
        <Separator className="my-2" />
        <Textarea
          value={schemaJson}
          readOnly
          rows={10}
          className="min-h-[220px] max-h-[320px]"
        />
      </div>

      <div className="rounded-xl border bg-background/50 p-4 flex flex-col gap-3">
        <p className="font-medium">Action items</p>
        <Separator className="my-2" />
        {actionItems.length ? (
          <ul className="space-y-2 text-sm text-muted-foreground max-h-[220px] overflow-y-auto pr-1">
            {actionItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing flagged yet. Convert a file to see the checklist.
          </p>
        )}
      </div>

      <div className="rounded-xl border bg-background/50 p-4 flex flex-col gap-3">
        <p className="font-medium">Diagnostics & FAQ harvest</p>
        <Separator className="my-2" />
        <div className="space-y-4 max-h-[280px] overflow-y-auto pr-2">
          <div>
            <p className="text-sm font-semibold">Diagnostics</p>
            {diagnostics.length ? (
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                {diagnostics.map((item, idx) => (
                  <li key={`${item}-${idx}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                We&apos;ll surface warnings from mammoth + converter here.
              </p>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold">Detected FAQ pairs</p>
            {conversion?.faqEntries.length ? (
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                {conversion.faqEntries.map((faq, idx) => (
                  <li key={`${faq.question}-${idx}`}>
                    <span className="font-medium text-foreground">
                      {faq.question}
                    </span>
                    <div dangerouslySetInnerHTML={{ __html: faq.answerHtml }} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Use &quot;FAQ: Question text&quot; in the doc to unlock FAQ schema.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

