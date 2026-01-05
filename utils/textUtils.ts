/**
 * Splits text into manageable chunks for the TTS API.
 * Optimized for larger chunks to reduce API calls and token overhead.
 */
export function chunkText(text: string, maxChars: number = 5000): string[] {
  const chunks: string[] = [];
  // Normalizing whitespace and removing common junk characters to save tokens
  let remainingText = text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();

  while (remainingText.length > 0) {
    if (remainingText.length <= maxChars) {
      chunks.push(remainingText);
      break;
    }

    // Attempt to split at a paragraph break first (\n\n)
    let splitIndex = remainingText.lastIndexOf('\n\n', maxChars);
    
    // Fallback 1: Sentence ending
    if (splitIndex === -1 || splitIndex < maxChars * 0.7) {
      splitIndex = remainingText.lastIndexOf('.', maxChars);
      if (splitIndex === -1) splitIndex = remainingText.lastIndexOf('?', maxChars);
      if (splitIndex === -1) splitIndex = remainingText.lastIndexOf('!', maxChars);
    }
    
    // Fallback 2: Any newline
    if (splitIndex === -1 || splitIndex < maxChars * 0.6) {
      splitIndex = remainingText.lastIndexOf('\n', maxChars);
    }

    // Fallback 3: Space
    if (splitIndex === -1 || splitIndex < maxChars * 0.5) {
      splitIndex = remainingText.lastIndexOf(' ', maxChars);
    }

    // Hard cut as absolute last resort
    if (splitIndex === -1) {
      splitIndex = maxChars;
    } else {
      splitIndex += 1; // Include the punctuation/space
    }

    const chunk = remainingText.substring(0, splitIndex).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    remainingText = remainingText.substring(splitIndex).trim();
  }

  return chunks;
}