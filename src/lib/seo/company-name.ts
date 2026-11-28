/** "NVIDIA Corporation" -> "NVIDIA": what people type before "hisse". */
export function shortCompanyName(name: string, symbol: string): string {
  const cleaned = name
    .replace(
      /,?\s+(Inc\.?|Incorporated|Corporation|Corp\.?|Company|Co\.?|Holdings?|Ltd\.?|plc|N\.V\.|S\.A\.|Limited|Group|Class [A-C]|Common Stock|ADR)(?=\s|,|$)/gi,
      ''
    )
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned || cleaned.toUpperCase() === symbol || cleaned.length > 22) return '';
  return cleaned;
}
