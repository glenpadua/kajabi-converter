import sanitizeHtml from "sanitize-html"

export interface TocEntry {
  id: string
  label: string
  level: number
}

export interface ImagePlaceholder {
  label: string
  altText: string
  note: string
}

export interface FaqEntry {
  question: string
  answerHtml: string
}

export interface ConversionPalette {
  bodyColor?: string
  accentColor?: string
  hoverColor?: string
}

export interface ConversionResult {
  bodyHtml: string
  rawHtml: string
  tocHtml: string
  toc: TocEntry[]
  plainText: string
  wordCount: number
  imagePlaceholders: ImagePlaceholder[]
  faqEntries: FaqEntry[]
  warnings: string[]
}

const defaultPalette: Required<ConversionPalette> = {
  bodyColor: "#2c3e50",
  accentColor: "#576ced",
  hoverColor: "orange",
}

const KAJABI_BOX_STYLE =
  "border: 2px solid #ccc; border-radius: 12px; padding: 20px; background-color: #f9f9f9; font-family: sans-serif; line-height: 1.6;"

const normalizeColor = (value?: string) => {
  if (!value) return undefined
  return value.startsWith("#") ? value.toLowerCase() : value
}

const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1",
    "h2",
    "h3",
    "h4",
    "p",
    "ul",
    "ol",
    "li",
    "strong",
    "em",
    "span",
    "a",
    "div",
    "blockquote",
    "br",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "img",
  ],
  allowedAttributes: {
    "*": ["style", "id", "data-image-slot", "data-alt"],
    a: ["href", "target", "rel", "onmouseover", "onmouseout"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel", "data"],
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

const mergeStyle = (existing: string | null, extra: string) =>
  [existing?.trim(), extra].filter(Boolean).join(" ")

const styleHasProperty = (styleValue: string | null, property: string) => {
  if (!styleValue) return false
  const regex = new RegExp(`${property}\\s*:`, "i")
  return regex.test(styleValue)
}

const collapseWhitespace = (value?: string | null) =>
  value?.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() ?? ""

const unwrapElement = (element: Element) => {
  const parent = element.parentNode
  if (!parent) return
  while (element.firstChild) {
    parent.insertBefore(element.firstChild, element)
  }
  parent.removeChild(element)
}

const shouldSkipParagraphWrap = (p: HTMLParagraphElement) => {
  const blockTags = new Set(["DIV", "TABLE", "IFRAME", "BLOCKQUOTE"])
  return Array.from(p.children).some((child) =>
    blockTags.has(child.tagName.toUpperCase())
  )
}

const BOX_START = "[[BOX]]"
const BOX_END = "[[/BOX]]"
const TOC_MARKER = "[[TOC]]"

const applyBoxMarkers = (root: HTMLElement, doc: Document) => {
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let startPlaceholder: Text | null = null

  const wrapRange = (startNode: Text, endNode: Text) => {
    const range = doc.createRange()
    range.setStartAfter(startNode)
    range.setEndBefore(endNode)
    const contents = range.extractContents()
    const box = doc.createElement("div")
    box.setAttribute("style", KAJABI_BOX_STYLE)
    box.appendChild(contents)
    startNode.replaceWith(box)
    endNode.remove()
  }

  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const value = node.nodeValue || ""

    let idx = value.indexOf(BOX_START)
    if (idx !== -1) {
      // Split to isolate the marker text
      const afterStart = node.splitText(idx)
      afterStart.splitText(BOX_START.length)
      afterStart.nodeValue = ""
      if (!startPlaceholder) {
        startPlaceholder = afterStart
      }
    }

    const valueAfterStart = node.nodeValue || ""
    idx = valueAfterStart.indexOf(BOX_END)
    if (idx !== -1 && startPlaceholder) {
      const afterEnd = node.splitText(idx)
      afterEnd.splitText(BOX_END.length)
      afterEnd.nodeValue = ""
      wrapRange(startPlaceholder, afterEnd)
      startPlaceholder = null
    }
  }
}

const insertToc = (root: HTMLElement, doc: Document, tocHtml: string) => {
  if (!tocHtml) return false
  const tempDiv = doc.createElement("div")
  tempDiv.innerHTML = tocHtml
  const tocOl = tempDiv.querySelector("ol")
  if (!tocOl) return false

  // Try explicit [[TOC]] marker
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const value = node.nodeValue || ""
    const idx = value.indexOf(TOC_MARKER)
    if (idx !== -1) {
      const after = node.splitText(idx)
      after.splitText(TOC_MARKER.length)
      after.nodeValue = ""
      node.parentNode?.insertBefore(tocOl, after)
      return true
    }
  }

  // Fallback: after first paragraph
  const firstP = root.querySelector("p")
  if (firstP && firstP.parentNode) {
    firstP.parentNode.insertBefore(tocOl, firstP.nextSibling)
    return true
  }

  // If no paragraphs, append to body
  root.appendChild(tocOl)
  return true
}

const styleNodes = (root: HTMLElement, palette: Required<ConversionPalette>) => {
  root.querySelectorAll("p").forEach((p) => {
    const text = collapseWhitespace(p.textContent)
    const containsMedia = Boolean(p.querySelector("img, iframe, table"))
    if (!text && !containsMedia) {
      p.remove()
      return
    }
    p.setAttribute(
      "style",
      mergeStyle(
        p.getAttribute("style"),
        `font-weight: 400; color: ${palette.bodyColor}; line-height: 1.8; margin-bottom: 1rem;`
      )
    )

    if (!shouldSkipParagraphWrap(p) && !p.querySelector("span")) {
      const span = p.ownerDocument?.createElement("span")
      if (span) {
        span.setAttribute("style", `color: ${palette.bodyColor};`)
        while (p.firstChild) {
          span.appendChild(p.firstChild)
        }
        p.appendChild(span)
      }
    }
  })

  root.querySelectorAll("li").forEach((li) => {
    li.setAttribute(
      "style",
      mergeStyle(
        li.getAttribute("style"),
        `font-weight: 400; color: ${palette.bodyColor}; margin-bottom: 0.5rem;`
      )
    )
  })

  root.querySelectorAll("blockquote").forEach((blockquote) => {
    blockquote.setAttribute(
      "style",
      mergeStyle(
        blockquote.getAttribute("style"),
        `border-left: 4px solid ${palette.accentColor}; padding-left: 1rem; color: ${palette.bodyColor}; font-style: italic;`
      )
    )
  })

  root.querySelectorAll("h1,h2,h3,h4").forEach((heading) => {
    heading.querySelectorAll("a").forEach((anchor) => {
      const hasHref = Boolean(anchor.getAttribute("href"))
      const hasText = Boolean(collapseWhitespace(anchor.textContent))
      if (!hasHref && !hasText) {
        anchor.remove()
      }
    })

    heading.querySelectorAll("strong,b").forEach((node) => {
      if (node.childNodes.length) {
        unwrapElement(node)
      } else {
        node.remove()
      }
    })

    const text = collapseWhitespace(heading.textContent)
    if (!text) {
      heading.remove()
      return
    }

    const docRef = heading.ownerDocument
    if (docRef) {
      const span = docRef.createElement("span")
      span.setAttribute("style", `color: ${palette.bodyColor};`)
      const strong = docRef.createElement("strong")
      strong.innerHTML = heading.innerHTML.trim()
      span.appendChild(strong)
      heading.innerHTML = span.outerHTML
    }

    heading.setAttribute(
      "style",
      mergeStyle(
        heading.getAttribute("style"),
        `font-weight: 400; color: ${palette.bodyColor}; margin: 2.5rem 0 1rem;`
      )
    )
  })

  // Style inline links only (exclude TOC links which are styled separately)
  root.querySelectorAll("a").forEach((anchor) => {
    // Skip TOC links (they're in ol/ul elements and styled separately)
    const parentList = anchor.closest("ol, ul")
    if (parentList) {
      // Check if this is a TOC by looking for the pattern we use in buildTocHtml
      const href = anchor.getAttribute("href")
      if (href && href.startsWith("#part")) {
        return
      }
    }

    // Trim leading/trailing whitespace from link text to avoid underlining spaces
    const firstChild = anchor.firstChild
    if (firstChild && firstChild.nodeType === 3) {
      // Node.TEXT_NODE = 3
      const text = firstChild.textContent || ""
      const leadingWhitespace = text.match(/^\s+/)?.[0]
      if (leadingWhitespace) {
        const parent = anchor.parentNode
        if (parent) {
          parent.insertBefore(anchor.ownerDocument.createTextNode(leadingWhitespace), anchor)
          firstChild.textContent = text.slice(leadingWhitespace.length)
        }
      }
    }

    const lastChild = anchor.lastChild
    if (lastChild && lastChild.nodeType === 3) {
      // Node.TEXT_NODE = 3
      const text = lastChild.textContent || ""
      const trailingWhitespace = text.match(/\s+$/)?.[0]
      if (trailingWhitespace) {
        const parent = anchor.parentNode
        if (parent) {
          lastChild.textContent = text.slice(0, -trailingWhitespace.length)
          parent.insertBefore(anchor.ownerDocument.createTextNode(trailingWhitespace), anchor.nextSibling)
        }
      }
    }

    const existingStyle = anchor.getAttribute("style") ?? ""
    const styles = [existingStyle.trim()]
    // Inline links should use blue color #3498db with underline
    if (!styleHasProperty(existingStyle, "color")) {
      styles.push(`color: #3498db;`)
    }
    if (!styleHasProperty(existingStyle, "text-decoration")) {
      styles.push("text-decoration: underline;")
    }
    anchor.setAttribute("style", styles.filter(Boolean).join(" "))
    anchor.setAttribute(
      "onmouseover",
      `this.style.color='${palette.hoverColor}'`
    )
    anchor.setAttribute(
      "onmouseout",
      `this.style.color='#3498db'`
    )
    if (!anchor.getAttribute("target")) {
      anchor.setAttribute("target", "_blank")
      anchor.setAttribute("rel", "noopener noreferrer")
    }
  })
}

const buildTocHtml = (
  entries: TocEntry[],
  palette: Required<ConversionPalette>
) => {
  if (!entries.length) return ""
  const items = entries
    .map(
      (entry) => `<li><a href="#${escapeHtml(entry.id)}" onmouseover="this.style.color='${palette.hoverColor}'" onmouseout="this.style.color='${palette.accentColor}'" style="color: ${palette.accentColor}; text-decoration: none;">${escapeHtml(entry.label)}<br /><br /></a></li>`
    )
    .join("")
  return `<ol>${items}</ol>`
}

const extractFaqEntries = (root: HTMLElement): FaqEntry[] => {
  const nodes = Array.from(root.querySelectorAll("h2, h3, h4, p"))
  const faqs: FaqEntry[] = []
  const consumed = new Set<Element>()

  nodes.forEach((node, idx) => {
    if (consumed.has(node)) return
    const text = node.textContent?.trim() ?? ""
    if (!/^((faq|q)\s*:)/i.test(text)) return
    const question = text.replace(/^((faq|q)\s*:)/i, "").trim()
    if (!question) return
    const answer = nodes.slice(idx + 1).find((candidate) => {
      if (consumed.has(candidate)) return false
      return Boolean(candidate.textContent?.trim())
    })
    if (answer) {
      faqs.push({
        question,
        answerHtml: sanitizeHtml(answer.innerHTML.trim(), sanitizeOptions),
      })
      consumed.add(answer)
    }
  })

  return faqs
}

export async function convertDocxToKajabi(
  arrayBuffer: ArrayBuffer,
  paletteInput?: ConversionPalette,
  includeToc?: boolean
): Promise<ConversionResult> {
  const paletteRaw = { ...defaultPalette, ...paletteInput }
  const palette = {
    bodyColor: normalizeColor(paletteRaw.bodyColor) ?? defaultPalette.bodyColor,
    accentColor:
      normalizeColor(paletteRaw.accentColor) ?? defaultPalette.accentColor,
    hoverColor:
      normalizeColor(paletteRaw.hoverColor) ?? defaultPalette.hoverColor,
  }
  const mammoth = await import("mammoth/mammoth.browser")

  const { value, messages } = await mammoth.convertToHtml(
    { arrayBuffer },
    { includeEmbeddedStyleMap: true }
  )

  const warnings =
    messages?.map((message) => message.message ?? "").filter(Boolean) ?? []

  const parser = new DOMParser()
  const doc = parser.parseFromString(value, "text/html")
  const root = doc.body
  if (!root) {
    return {
      bodyHtml: "",
      rawHtml: value,
      tocHtml: "",
      toc: [],
      plainText: "",
      wordCount: 0,
      imagePlaceholders: [],
      faqEntries: [],
      warnings: warnings.concat("Document body could not be parsed."),
    }
  }

  const imagePlaceholders: ImagePlaceholder[] = []
  let imageIndex = 1
  root.querySelectorAll("img").forEach((img) => {
    const altText = img.getAttribute("alt")?.trim() || `Image ${imageIndex}`
    const label = `Image ${imageIndex}`
    const placeholder = doc.createElement("div")
    placeholder.setAttribute("data-image-slot", label)
    placeholder.setAttribute("data-alt", altText)
    placeholder.setAttribute(
      "style",
      `border: 1px dashed ${palette.accentColor}; padding: 16px; text-align: center; margin: 24px 0; color: ${palette.accentColor}; font-style: italic;`
    )
    placeholder.innerHTML = `Upload <strong>${escapeHtml(
      label
    )}</strong> via Kajabi and replace this placeholder. Alt suggestion: ${escapeHtml(
      altText
    )}`
    img.replaceWith(placeholder)
    imagePlaceholders.push({
      label,
      altText,
      note: `Upload ${label} and set alt text to "${altText}".`,
    })
    imageIndex += 1
  })

  // Fix table structure - unwrap paragraphs from th/td elements
  root.querySelectorAll("th, td").forEach((cell) => {
    const paragraphs = Array.from(cell.querySelectorAll("p"))
    paragraphs.forEach((p) => {
      unwrapElement(p)
    })
  })

  // Fix table structure - ensure proper thead/tbody separation and th/td usage
  root.querySelectorAll("table").forEach((table) => {
    const thead = table.querySelector("thead")
    const tbody = table.querySelector("tbody")
    const allRows = Array.from(table.querySelectorAll("tr"))

    if (allRows.length === 0) return

    // If no thead/tbody structure, we need to rebuild it
    if (!thead && !tbody) {
      // Create thead and tbody
      const newThead = doc.createElement("thead")
      const newTbody = doc.createElement("tbody")

      // First row goes to thead, rest to tbody
      const firstRow = allRows[0]
      if (firstRow) {
        // Convert all cells in first row to th if they're not already
        firstRow.querySelectorAll("td").forEach((td) => {
          const th = doc.createElement("th")
          th.innerHTML = td.innerHTML
          td.replaceWith(th)
        })
        newThead.appendChild(firstRow)
      }

      // Remaining rows go to tbody
      allRows.slice(1).forEach((row) => {
        // Convert all cells in data rows to td if they're th
        row.querySelectorAll("th").forEach((th) => {
          const td = doc.createElement("td")
          td.innerHTML = th.innerHTML
          th.replaceWith(td)
        })
        newTbody.appendChild(row)
      })

      // Replace table contents
      table.innerHTML = ""
      if (newThead.children.length > 0) {
        table.appendChild(newThead)
      }
      if (newTbody.children.length > 0) {
        table.appendChild(newTbody)
      }
    } else {
      // Fix existing structure - ensure th in thead, td in tbody
      if (thead) {
        thead.querySelectorAll("tr").forEach((row) => {
          row.querySelectorAll("td").forEach((td) => {
            const th = doc.createElement("th")
            th.innerHTML = td.innerHTML
            td.replaceWith(th)
          })
        })
      }

      if (tbody) {
        tbody.querySelectorAll("tr").forEach((row) => {
          row.querySelectorAll("th").forEach((th) => {
            const td = doc.createElement("td")
            td.innerHTML = th.innerHTML
            th.replaceWith(td)
          })
        })
      } else {
        // If we have thead but no tbody, move non-header rows to tbody
        const headerRows = thead ? Array.from(thead.querySelectorAll("tr")) : []
        const dataRows = allRows.filter((row) => !headerRows.includes(row))
        if (dataRows.length > 0) {
          const newTbody = doc.createElement("tbody")
          dataRows.forEach((row) => {
            row.querySelectorAll("th").forEach((th) => {
              const td = doc.createElement("td")
              td.innerHTML = th.innerHTML
              th.replaceWith(td)
            })
            newTbody.appendChild(row)
          })
          table.appendChild(newTbody)
        }
      }
    }

    // Apply table styles from sample
    table.setAttribute("style", "width: 100%; border-collapse: collapse; min-width: 500px;")

    // Style header row with background color
    const headerRow = table.querySelector("thead tr")
    if (headerRow) {
      headerRow.setAttribute("style", "background-color: #f4f4f4;")
    }

    // Style all cells with border and padding
    table.querySelectorAll("th, td").forEach((cell) => {
      cell.setAttribute("style", "padding: 12px; border: 1px solid #ddd;")
    })
  })

  applyBoxMarkers(root, doc)

  styleNodes(root, palette)

  // Remove empty paragraphs after all styling (including those created by image replacement)
  root.querySelectorAll("p").forEach((p) => {
    const text = collapseWhitespace(p.textContent)
    const containsMedia = Boolean(p.querySelector("img, iframe, table, div[data-image-slot]"))
    if (!text && !containsMedia) {
      p.remove()
    }
  })

  const tocEntries: TocEntry[] = []
  let sectionIndex = 0
  const h2Headings = Array.from(root.querySelectorAll("h2"))
  h2Headings.forEach((heading) => {
    const text = collapseWhitespace(heading.textContent)
    if (!text) {
      return
    }
    sectionIndex += 1
    const anchor = `part${sectionIndex}`
    heading.setAttribute("id", anchor)
    tocEntries.push({
      id: anchor,
      label: text,
      level: 2,
    })
  })

  if (includeToc && tocEntries.length > 0) {
    const tocHtml = buildTocHtml(tocEntries, palette)
    insertToc(root, doc, tocHtml)
  }

  const faqEntries = extractFaqEntries(root)

  const sanitizedBody = sanitizeHtml(root.innerHTML, sanitizeOptions)

  const plainText = root.textContent?.replace(/\s+/g, " ").trim() ?? ""
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0

  return {
    bodyHtml: sanitizedBody,
    rawHtml: value,
    tocHtml: buildTocHtml(tocEntries, palette),
    toc: tocEntries,
    plainText,
    wordCount,
    imagePlaceholders,
    faqEntries,
    warnings,
  }
}

