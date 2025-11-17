"use client"

import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import type { FormValues } from "./types"

interface ConversionFormProps {
  form: UseFormReturn<FormValues>
  isConverting: boolean
  docBuffer: ArrayBuffer | null
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>
  onSlugFocus: () => void
  onPermalinkFocus: () => void
}

export function ConversionForm({
  form,
  isConverting,
  docBuffer,
  onSubmit,
  onSlugFocus,
  onPermalinkFocus,
}: ConversionFormProps) {
  return (
    <Form {...form}>
      <form
        onSubmit={onSubmit}
        className="rounded-2xl border bg-card p-5 shadow-sm flex flex-col gap-6"
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)]">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Post metadata</h2>
                <p className="text-sm text-muted-foreground">
                  Headline, slug, and canonical URL for schema + TOC anchors.
                </p>
              </div>
              <FormField
                control={form.control}
                name="headline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Headline</FormLabel>
                    <FormControl>
                      <Input placeholder="8 Ways to Promote Your Music on a Budget" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="8-ways-to-promote-your-music"
                          {...field}
                          onFocus={onSlugFocus}
                          onChange={(event) => field.onChange(event.target.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="siteBaseUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Site base URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://www.greaserelease.co" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="permalink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Canonical permalink</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://www.greaserelease.co/blog/8-ways..."
                        {...field}
                        onFocus={onPermalinkFocus}
                        onChange={(event) => field.onChange(event.target.value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="datePublished"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publish time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dateModified"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Modified time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Search + schema</h2>
                <p className="text-sm text-muted-foreground">
                  Summary, section, keywords, and hero images for JSON-LD.
                </p>
              </div>
              <FormField
                control={form.control}
                name="shortDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short description</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Summarize the post in 1–2 sentences."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="articleSection"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Article section</FormLabel>
                      <FormControl>
                        <Input placeholder="Music Promotion" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="keywords"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Keywords (comma separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="music marketing, kajabi" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="heroImages"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hero image URLs (one per line)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="https://example.com/hero.jpg"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Author + publisher</h2>
                <p className="text-sm text-muted-foreground">
                  Controls the attribution in JSON-LD.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="authorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="authorUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author URL</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="publisherName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publisher name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="publisherLogo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publisher logo URL</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">CTA block</h2>
                <p className="text-sm text-muted-foreground">
                  Optional outro content appended after the article body.
                </p>
              </div>
              <FormField
                control={form.control}
                name="ctaHeadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CTA headline</FormLabel>
                    <FormControl>
                      <Input placeholder="We have curators ready..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ctaBody"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CTA copy</FormLabel>
                    <FormControl>
                      <Textarea rows={3} placeholder="Explain the offer." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="ctaButtonLabel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CTA button label</FormLabel>
                      <FormControl>
                        <Input placeholder="Submit your music" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ctaButtonUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CTA button URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Presentation</h2>
                <p className="text-sm text-muted-foreground">
                  Match the color accents Kajabi expects + toggle helpers.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="brandColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Body text color</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            className="h-10 w-16 rounded-md border border-input bg-background p-1"
                            value={field.value}
                            onChange={(event) => field.onChange(event.target.value)}
                          />
                          <Input
                            value={field.value}
                            onChange={(event) => field.onChange(event.target.value)}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accentColor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accent color</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            className="h-10 w-16 rounded-md border border-input bg-background p-1"
                            value={field.value}
                            onChange={(event) => field.onChange(event.target.value)}
                          />
                          <Input
                            value={field.value}
                            onChange={(event) => field.onChange(event.target.value)}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="includeToc"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-xl border px-4 py-3">
                    <div>
                      <FormLabel className="text-base">Generate TOC</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Anchored list that mirrors the Kajabi samples.
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="faqEnabled"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-xl border px-4 py-3">
                    <div>
                      <FormLabel className="text-base">Include FAQ schema</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        We&apos;ll use &quot;FAQ:&quot; headings inside the doc as question markers.
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isConverting || !docBuffer}
        >
          {isConverting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Converting…
            </>
          ) : (
            "Convert to Kajabi HTML"
          )}
        </Button>
      </form>
    </Form>
  )
}

