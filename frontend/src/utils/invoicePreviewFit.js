export function getInvoicePreviewScale(availableWidth, paperWidth) {
  if (!Number.isFinite(availableWidth) || !Number.isFinite(paperWidth) ||
      availableWidth <= 0 || paperWidth <= 0) return 1;
  return Math.min(1, availableWidth / paperWidth);
}

// Fit the regular invoice to its real content width. As in the proven draft
// hotfix, measuring the wrapper's height or observing the paper causes feedback
// risk. Observe wrapper width only and keep the natural paper size independent.
export function observeInvoicePreview(preview, paper) {
  if (!preview || !paper) return undefined;
  let lastWidth = -1;
  const fit = (force = false) => {
    if (window.matchMedia("print").matches) return;
    const width = preview.clientWidth;
    if (width <= 0 || paper.offsetWidth <= 0 || (!force && lastWidth === width)) return;
    const height = Math.max(paper.offsetHeight, paper.scrollHeight);
    if (height <= 0) return;
    lastWidth = width;
    const scale = getInvoicePreviewScale(width, paper.offsetWidth);
    paper.style.transform = `scale(${scale})`;
    preview.style.height = `${Math.ceil(height * scale)}px`;
  };
  fit(true);
  const resize = () => fit();
  const afterPrint = () => fit(true);
  const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
  observer?.observe(preview);
  window.addEventListener("resize", resize);
  window.addEventListener("afterprint", afterPrint);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("afterprint", afterPrint);
    preview.style.height = "";
    paper.style.transform = "";
  };
}
