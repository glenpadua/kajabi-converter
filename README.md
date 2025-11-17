# Kajabi Converter

A Next.js web app that converts Google Docs exports (`.docx`) into Kajabi-compatible HTML with automatic schema markup, table of contents, and FAQ support.

## Features

- **DOCX to HTML conversion** - Upload a `.docx` file exported from Google Docs and convert it to Kajabi-ready HTML
- **Automatic TOC generation** - Generates an anchored table of contents from H2 headings that matches Kajabi's format
- **FAQ schema extraction** - Automatically extracts FAQ entries from headings prefixed with "FAQ:" or "Q:" and generates JSON-LD schema
- **JSON-LD schema generation** - Creates complete `BlogPosting` schema with breadcrumbs, author info, and structured data
- **Image placeholders** - Replaces images with styled placeholders that include upload instructions and alt text suggestions
- **CTA block builder** - Optional call-to-action section appended to the article body
- **Customizable styling** - Set brand colors and accent colors that match your Kajabi theme
- **Table formatting** - Automatically structures tables with proper thead/tbody separation
- **Link styling** - Applies Kajabi-expected link styles with hover effects
- **Copy & download** - One-click copy to clipboard or download as HTML file

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Usage

1. **Upload a DOCX file** - Drag and drop or click to upload a `.docx` file exported from Google Docs
2. **Fill in metadata**:
   - **Post metadata**: Headline, slug, site base URL, canonical permalink, publish/modified dates
   - **Search + schema**: Short description, article section, keywords, hero image URLs
   - **Author + publisher**: Author name/URL, publisher name/logo URL
   - **CTA block** (optional): Headline, body copy, button label and URL
   - **Presentation**: Brand color, accent color, TOC toggle, FAQ schema toggle
3. **Convert** - Click "Convert to Kajabi HTML" to process the document
4. **Copy output** - Copy the HTML and paste into Kajabi's HTML editor, then copy the JSON-LD schema into Kajabi's SEO tab

## How It Works

### Document Processing

- Uses [mammoth.js](https://github.com/mwilliamson/mammoth.js) to convert DOCX to HTML
- Sanitizes HTML to allow only safe tags and attributes
- Applies Kajabi-specific styling to headings, paragraphs, links, and tables
- Extracts and structures table of contents from H2 headings
- Replaces images with styled placeholder divs that include upload instructions

### FAQ Extraction

The converter looks for headings that start with "FAQ:" or "Q:" followed by the question text. The next non-empty element becomes the answer. These are automatically extracted and formatted into JSON-LD `FAQPage` schema.

Example in your DOCX:
```
FAQ: How do I submit my music?
[Answer paragraph here]
```

### Table of Contents

All H2 headings are automatically:
- Assigned anchor IDs (`#part1`, `#part2`, etc.)
- Added to a TOC list with proper styling
- Inserted before the first H2 if the TOC option is enabled

### Schema Generation

Generates complete JSON-LD `BlogPosting` schema including:
- Article metadata (headline, description, dates, keywords)
- Author and publisher information
- Breadcrumb navigation
- Hero images
- FAQ entries (if enabled and found)
- Word count and accessibility info

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **mammoth.js** - DOCX to HTML conversion
- **sanitize-html** - HTML sanitization

## Project Structure

```
├── app/
│   ├── page.tsx          # Main page component
│   └── layout.tsx        # Root layout
├── components/
│   ├── ConversionForm.tsx    # Form for metadata input
│   ├── ConversionOutput.tsx  # Output display with copy/download
│   ├── FileUploadSection.tsx # File upload UI
│   └── types.ts              # Form schema and types
├── lib/
│   ├── converter.ts          # Core DOCX conversion logic
│   ├── schema.ts             # JSON-LD schema builder
│   └── conversion-utils.ts   # Helper functions
└── samples/                  # Sample HTML outputs
```

## Notes

- The converter expects DOCX files exported from Google Docs for best results
- Images are replaced with placeholders - you'll need to upload them manually in Kajabi
- FAQ entries must be prefixed with "FAQ:" or "Q:" in the document
- The TOC only includes H2 headings
- All links are set to open in new tabs with proper security attributes

## License

Private project.
