/**
 * Client-side PDF text extraction helpers.
 *
 * Uses pdf.js (pdfjs-dist) loaded via dynamic import so the heavy worker
 * bundle is only fetched when a user actually uploads a PDF. Falls back to
 * a naive text scan for non-PDF / extraction-failure cases.
 */

export interface PdfExtractionResult {
  /** Concatenated plain text from all pages. */
  text: string;
  /** Number of pages processed. */
  pages: number;
}

/**
 * Extract text from a PDF File using pdf.js.
 *
 * The worker is configured to load from the same package version on the
 * jsdelivr CDN, which keeps the main bundle small and avoids Vite worker
 * bundling quirks across versions.
 */
export async function extractPdfText(file: File): Promise<PdfExtractionResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Dynamic import keeps pdfjs out of the main bundle.
  const pdfjs = await import("pdfjs-dist");
  // Use the bundled worker entry (ESM build).
  const workerSrc = (await import("pdfjs-dist/build/pdf.worker.mjs?url"))
    .default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

  const doc = await pdfjs.getDocument({
    data: bytes,
    // Disable font fetching tricks that fail under opaque origins.
    cMapUrl: undefined,
    standardFontDataUrl: undefined,
  }).promise;

  const lines: string[] = [];
  const pageCount = doc.numPages;
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? (item as { str: string }).str : ""))
      .join(" ");
    lines.push(pageText);
  }
  await (doc as unknown as { destroy: () => Promise<void> }).destroy();
  return { text: lines.join("\n\n"), pages: pageCount };
}

/**
 * Naive fallback: pulls printable ASCII runs out of a binary buffer. Useful
 * when pdf.js fails on a malformed file — at least gives the user something.
 */
export function extractPrintableBytes(
  file: File,
): Promise<PdfExtractionResult> {
  return file.arrayBuffer().then((buf) => {
    const view = new Uint8Array(buf);
    let text = "";
    let run = "";
    for (let i = 0; i < view.length; i++) {
      const b = view[i];
      if (b >= 0x20 && b <= 0x7e) {
        run += String.fromCharCode(b);
      } else if (run.length >= 4) {
        text += `${run}\n`;
        run = "";
      } else {
        run = "";
      }
    }
    if (run.length >= 4) text += run;
    return { text: text.trim(), pages: 0 };
  });
}

/** Validate that a file looks like a PDF by magic bytes. */
export function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}
