import mammoth from "mammoth";

/**
 * Extract clean text content from binary uploaded resume files (PDF, DOCX, TXT, MD)
 */
export async function parseResumeFile(
  fileBuffer: Buffer,
  fileName: string
): Promise<{ text: string; wordCount: number }> {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  let extractedText = "";

  if (ext === "docx" || ext === "doc") {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    extractedText = result.value;
  } else if (ext === "txt" || ext === "md") {
    extractedText = fileBuffer.toString("utf-8");
  } else if (ext === "pdf") {
    // Extract stream strings from PDF buffer
    const rawPdf = fileBuffer.toString("latin1");
    const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
    const textPieces: string[] = [];

    let match: RegExpExecArray | null;
    while ((match = streamRegex.exec(rawPdf)) !== null) {
      const streamContent = match[1];
      // Match text in parenthesis (Text) Tj or [(T)(e)(x)(t)] TJ
      const tjMatches = streamContent.match(/\((.*?)\)\s*Tj/g) || [];
      for (const tj of tjMatches) {
        const textPart = tj.replace(/^\(/, "").replace(/\)\s*Tj$/, "");
        if (textPart.trim()) textPieces.push(textPart);
      }
    }

    if (textPieces.length > 0) {
      extractedText = textPieces.join(" ");
    } else {
      // Fallback text extraction from raw string
      const cleanChars = rawPdf.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\xFF]/g, " ");
      const words = cleanChars.match(/[A-Za-z0-9,.\-@/:()]{3,}/g) || [];
      extractedText = words.slice(0, 800).join(" ");
    }
  } else {
    // Default utf-8 read
    extractedText = fileBuffer.toString("utf-8");
  }

  // Clean formatting: normalize whitespace and line breaks
  extractedText = extractedText
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const words = extractedText.split(/\s+/).filter(Boolean);

  return {
    text: extractedText,
    wordCount: words.length,
  };
}
