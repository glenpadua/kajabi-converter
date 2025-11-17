"use client"

import { useRef } from "react"
import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FileUploadSectionProps {
  selectedFile: string
  docBuffer: ArrayBuffer | null
  onFilePick: (file: File | undefined) => Promise<void>
  onClear: () => void
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void
}

export function FileUploadSection({
  selectedFile,
  docBuffer,
  onFilePick,
  onClear,
  onDrop,
}: FileUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const dropzoneClasses = cn(
    "flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 px-4 py-8 text-center transition hover:border-primary focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40",
    !docBuffer && "min-h-[180px]"
  )

  return (
    <section
      className="rounded-2xl border bg-card p-5 shadow-sm"
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
    >
      <div className={dropzoneClasses}>
        <Upload className="mb-3 size-6 text-muted-foreground" />
        <p className="font-medium">
          {selectedFile || "Drag a .docx file here"}
        </p>
        <p className="text-sm text-muted-foreground">
          Export from Google Docs as .docx so headings + lists stay intact.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            Choose file
          </Button>
          {docBuffer && (
            <Button
              type="button"
              variant="outline"
              onClick={onClear}
            >
              Clear
            </Button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx"
          className="sr-only"
          onChange={(event) => onFilePick(event.target.files?.[0])}
        />
      </div>
    </section>
  )
}

