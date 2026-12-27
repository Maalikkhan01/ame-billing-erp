// Same fit-to-width math as the existing final invoice, using natural paper size.
export function getDraftPreviewDimensions(availableWidth, paperWidth, paperHeight) {
  if (![availableWidth, paperWidth, paperHeight].every((value) => Number.isFinite(value) && value > 0)) return null;
  const scale = Math.min(1, availableWidth / paperWidth);
  return { scale, height: Math.ceil(paperHeight * scale) };
}
