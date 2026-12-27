import { useEffect, useState } from "react";
import { getHoldBillById } from "../services/holdBillService";
import { createDraftInvoice } from "../utils/draftInvoice";

export default function useHoldBill(id) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getHoldBillById(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const holdBill = data?.holdBill;
        if (data?.success !== true || String(holdBill?._id) !== id) {
          throw new Error("Hold bill not found.");
        }
        const draft = createDraftInvoice(holdBill);
        setResult({ id, attempt, holdBill, draft, error: "" });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({
          id, attempt, holdBill: null, draft: null,
          error: error.response?.status === 404
            ? "Hold bill not found. It may have been finalized or deleted."
            : error.response?.data?.message || error.message || "Unable to load hold bill.",
        });
      });
    return () => controller.abort();
  }, [id, attempt]);

  const current = result?.id === id && result?.attempt === attempt ? result : null;
  return {
    loading: !current,
    holdBill: current?.holdBill,
    draft: current?.draft,
    error: current?.error,
    retry: () => setAttempt((value) => value + 1),
  };
}
