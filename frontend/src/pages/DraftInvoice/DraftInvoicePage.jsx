import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import PageLoader from "../../components/loading/PageLoader";
import InvoicePrintSizeModal from "../../components/billing/InvoicePrintSizeModal";
import useHoldBill from "../../hooks/useHoldBill";
import { downloadPdf } from "../../utils/pdf";
import { buildDraftPages } from "../../utils/draftInvoice";
import { getDraftPreviewDimensions } from "../../utils/draftPreviewFit";
import { getInvoicePrintRecommendation, INVOICE_PRINT_SIZES } from "../../utils/invoicePrintSize";
import "../Invoice/InvoicePrint.css";
import "./DraftInvoicePrint.css";

const formatNumber = (value) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 3 }).format(value);
const formatCurrency = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(value);

const unitLabels = {
  PIECE: "Pcs", Ladi: "Ladi", PACKET: "Pkt", GRAM: "Gram", KG: "Kg",
  SET: "Set", Jar: "Jar", OUTER: "Outer", BOX: "Box", BAG: "Bag",
};

function layoutFits(element) {
  return [...element.querySelectorAll(".invoice-page, .invoice-table-wrapper")]
    .every((node) => node.scrollHeight <= node.clientHeight + 2);
}

function DraftDocument({ draft, holdBill }) {
  const navigate = useNavigate();
  const recommendation = getInvoicePrintRecommendation(draft);
  const [size, setSize] = useState(recommendation.recommendedSize);
  const [action, setAction] = useState(null);
  const [busyAction, setBusyAction] = useState(null);
  const busy = Boolean(busyAction);
  const [outputError, setOutputError] = useState("");
  const outputLock = useRef(false);
  const previewRef = useRef(null);
  const documentRef = useRef(null);
  const printStyleRef = useRef(null);

  const isA6 = size === INVOICE_PRINT_SIZES.A6;
  const pages = buildDraftPages(draft.items, size);
  const paperClass = isA6 ? "a6" : "a5";
  const savedDate = new Date(draft.updatedAt).toLocaleString("en-IN");

  useEffect(() => {
    const preview = previewRef.current;
    const doc = documentRef.current;
    if (!preview || !doc) return;

    // Measure the full paper, like the existing InvoicePage. Never observe the
    // scaled document itself: flex stretch + repeated height updates can shrink it.
    let lastWidth = -1;
    const updateInvoiceScale = (force = false) => {
      if (window.matchMedia("print").matches) return;
      const width = preview.clientWidth;
      if (!force && width === lastWidth) return;
      const dimensions = getDraftPreviewDimensions(
        width, doc.offsetWidth, Math.max(doc.offsetHeight, doc.scrollHeight),
      );
      if (!dimensions) return;
      lastWidth = width;
      doc.style.transform = `scale(${dimensions.scale})`;
      preview.style.height = `${dimensions.height}px`;
    };
    updateInvoiceScale(true);
    const onResize = () => updateInvoiceScale();
    const afterPrint = () => updateInvoiceScale(true);
    // Watch wrapper width only. Its height changes do not trigger a new scale.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    observer?.observe(preview);
    window.addEventListener("resize", onResize);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("afterprint", afterPrint);
      preview.style.height = "";
      doc.style.transform = "";
    };
  }, [size]);

  // Keep the same physical paper dimensions as the regular InvoicePage.
  // Re-append immediately before Print, as the original invoice does.
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "ame-draft-print-page-size";
    style.textContent = `@media print { @page { size: ${isA6 ? "105mm 148mm" : "148mm 210mm"}; margin: 0; } }`;
    document.head.appendChild(style);
    printStyleRef.current = style;
    return () => {
      style.remove();
      printStyleRef.current = null;
    };
  }, [isA6]);

  const openOutput = (nextAction) => {
    if (outputLock.current) return;
    setOutputError("");
    setAction(nextAction);
  };

  const confirmOutput = async () => {
    if (outputLock.current || !action) return;
    outputLock.current = true;
    setBusyAction(action);
    setAction(null);
    let exportHost;
    try {
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const doc = documentRef.current;
      if (!doc) return;
      if (!layoutFits(doc)) {
        throw new Error(isA6
          ? "Some details do not fit A6. Select A5 and try again."
          : "Some details do not fit the A5 page. Please review the item names before printing.");
      }
      if (action === "print") {
        // Put the selected size last in the cascade, like the working final invoice.
        if (printStyleRef.current) document.head.appendChild(printStyleRef.current);
        window.print();
      } else {
        // Export an unscaled copy so mobile screen scaling never shrinks the PDF.
        exportHost = document.createElement("div");
        exportHost.className = "no-print";
        exportHost.style.cssText = "position:fixed;left:-10000px;top:0;pointer-events:none;";
        const copy = doc.cloneNode(true);
        copy.style.transform = "none";
        copy.style.height = "auto";
        copy.classList.add("ame-draft-export");
        exportHost.appendChild(copy);
        document.body.appendChild(exportHost);
        await downloadPdf({ element: copy, filename: `Draft-Hold-${draft.reference}.pdf`, paperSize: size });
      }
    } catch (error) {
      setOutputError(error.message || "Unable to print this draft.");
    } finally {
      exportHost?.remove();
      outputLock.current = false;
      setBusyAction(null);
    }
  };

  return (
    <div className="invoice-container ame-draft-container">
      <div className="invoice-toolbar no-print">
        <div className="invoice-actions">
          <Button variant="secondary" loading={busyAction === "print"} disabled={busy} onClick={() => openOutput("print")}>Print</Button>
          <Button variant="secondary" loading={busyAction === "pdf"} disabled={busy} onClick={() => openOutput("pdf")}>PDF</Button>
          <Button variant="success" disabled={busy} onClick={() => navigate("/billing", { state: { holdBill } })}>Resume Bill</Button>
          <Button variant="secondary" disabled={busy} onClick={() => navigate("/hold-bills")}>Back</Button>
        </div>
        <div className="invoice-size-reminder">
          Recommended print size: <strong>{recommendation.recommendedSize}</strong>
          <span>{recommendation.itemCount} items · Preview: {size}</span>
        </div>
        {busy && <p role="status">Preparing document...</p>}
        {outputError && <p role="alert">{outputError}</p>}
      </div>
      <div ref={previewRef} className="invoice-preview-wrapper">
        <div ref={documentRef} className={`invoice-document invoice-document-${paperClass} ame-draft-document`} data-paper-size={size}>
          {pages.map((page, index) => (
            <div key={page.start} className={`invoice-page invoice-page-${paperClass}`}>
              <div className="invoice-header">
                <p className="ame-draft-label">HOLD BILL — DRAFT INVOICE · NOT FINAL</p>
                <div className="invoice-header-grid">
                  <div className="invoice-shop-info">
                    <h2>A M</h2>
                    <p>Pandhurna</p>
                    <p>Mobile: 9074001099</p>
                    <p className="invoice-meta">Saved: {savedDate}</p>
                    <p className="invoice-meta ame-draft-reference">Hold Ref: {draft.reference}</p>
                  </div>
                  <div className="invoice-customer-info">
                    <p>Customer: <strong className="customer-name">{draft.customerName}</strong></p>
                  </div>
                </div>
              </div>
              <div className="invoice-table-wrapper">
                <table className="invoice-table">
                  <thead><tr>
                    <th className="col-sno">S.No</th><th className="col-product">Product</th>
                    <th className="col-qty">Qty</th><th className="col-unit">Unit</th>
                    <th className="col-rate">Rate</th><th className="col-amount">Amount</th>
                  </tr></thead>
                  <tbody>
                    {page.items.map((item, row) => (
                      <tr key={page.start + row}>
                        <td className="cell-sno">{page.start + row + 1}</td>
                        <td className="invoice-product-name">{item.productName}</td>
                        <td className="cell-qty">{formatNumber(item.qty)}</td>
                        <td className="cell-unit">{unitLabels[item.unitType] || item.unitType}</td>
                        <td className="cell-rate">{formatNumber(item.rate)}</td>
                        <td className="cell-amount">{formatNumber(item.amount)}</td>
                      </tr>
                    ))}
                    {isA6 && <tr className="empty-row" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <td key={i} />)}</tr>}
                  </tbody>
                </table>
              </div>
              {index === pages.length - 1 && (
                <div className="ame-draft-totals">
                  <div className="ame-draft-subtotal"><span>Subtotal: {formatCurrency(draft.subtotal)}</span><span>Round off: {formatCurrency(draft.roundOff)}</span></div>
                  <div className="invoice-total-box">
                    <div>Total Items: {draft.items.length}</div>
                    <div className="grand-total">Estimated Total: {formatCurrency(draft.grandTotal)}</div>
                  </div>
                </div>
              )}
              <div className="page-footer">For goods picking and verification only. Page {index + 1} of {pages.length}</div>
            </div>
          ))}
        </div>
      </div>
      <InvoicePrintSizeModal open={Boolean(action)} recommendation={recommendation}
        selectedSize={size} onSelectSize={setSize} onConfirm={confirmOutput}
        onClose={() => setAction(null)} confirmLabel={action === "pdf" ? "Generate PDF" : "Print"} />
    </div>
  );
}

export default function DraftInvoicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loading, holdBill, draft, error, retry } = useHoldBill(id);

  return (
    <MainLayout>
      {loading ? <PageLoader label="Loading draft invoice..." /> : error ? (
        <div className="invoice-not-found no-print">
          <p role="alert">{error}</p>
          <div className="invoice-actions ame-draft-error-actions">
            <Button onClick={retry}>Retry</Button>
            <Button variant="secondary" onClick={() => navigate("/hold-bills")}>Back to Hold Bills</Button>
          </div>
        </div>
      ) : <DraftDocument key={id} draft={draft} holdBill={holdBill} />}
    </MainLayout>
  );
}
