// A single connection coordinator shared by every API service and React screen.
export const READY_TTL_MS = 60_000;
export const CONNECTION_TIMEOUT_MS = 90_000;

export function healthUrl(baseURL, origin) {
  if (!baseURL) throw new Error("VITE_API_URL is not configured.");
  const url = new URL(baseURL, origin);
  url.pathname = url.pathname.replace(/\/+$/, "").replace(/\/api$/, "") || "/";
  url.search = "";
  url.hash = "";
  return url.href;
}

export function createConnectionStore({
  probe,
  now = Date.now,
  ttl = READY_TTL_MS,
}) {
  let state = { phase: "idle", pending: 0, loginPending: 0, error: "", uncertainWrite: false, foregroundFailure: false, retrying: false };
  let checkedAt = -Infinity;
  let inFlight = null;
  const listeners = new Set();

  function update(patch) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  }

  function ensureReady({ force = false } = {}) {
    if (inFlight) return inFlight;
    if (!force && state.phase === "ready" && now() - checkedAt < ttl) {
      return Promise.resolve();
    }
    update({ phase: "connecting", retrying: force });
    inFlight = Promise.resolve()
      .then(probe)
      .then(() => {
        checkedAt = now();
        update({ phase: "ready", error: state.uncertainWrite ? "Server connected. Verify the previous operation before submitting again." : "", foregroundFailure: state.uncertainWrite, retrying: false });
      })
      .catch((error) => {
        checkedAt = -Infinity;
        update({ phase: "error", error: error.message || "Unable to reach the server.", foregroundFailure: state.pending > 0 || force, retrying: false });
        throw error;
      })
      .finally(() => { inFlight = null; });
    return inFlight;
  }

  function beginRequest(isLogin = false) {
    update({
      pending: state.pending + 1,
      loginPending: state.loginPending + Number(isLogin),
    });
    let finished = false;
    return () => {
      if (finished) return;
      finished = true;
      update({
        pending: Math.max(0, state.pending - 1),
        loginPending: Math.max(0, state.loginPending - Number(isLogin)),
      });
    };
  }

  function markResponse() {
    // Any real HTTP API response confirms reachability, not business success.
    checkedAt = now();
    if (state.phase !== "connecting") update({ phase: "ready" });
  }

  function markUnavailable(message, uncertainWrite = false) {
    checkedAt = -Infinity;
    update({ phase: "error", error: message, foregroundFailure: true, uncertainWrite: state.uncertainWrite || uncertainWrite });
  }

  function dismiss() { update({ error: "", uncertainWrite: false, foregroundFailure: false }); }

  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    ensureReady,
    beginRequest,
    markResponse,
    markUnavailable,
    dismiss,
  };
}

// Only retry the read-only health check, never a billing or payment request.
export async function probeServer(url, {
  fetcher = globalThis.fetch,
  timeout = CONNECTION_TIMEOUT_MS,
  retryDelay = 1500,
} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    while (!controller.signal.aborted) {
      try {
        const response = await fetcher(url, {
          method: "GET",
          cache: "no-store",
          credentials: "omit",
          signal: controller.signal,
        });
        if (response.ok) {
          const data = await response.json();
          if (data?.success === true && data.message === "AME Billing API Running") return;
          throw new Error("Unexpected health response. Check VITE_API_URL.");
        }
        if (![502, 503, 504, 429].includes(response.status)) {
          throw new Error(`Server health check failed (HTTP ${response.status}). Check the API URL.`);
        }
      } catch (error) {
        if (controller.signal.aborted) break;
        // Configuration errors must surface immediately; network failures may be a cold start.
        if (!(error instanceof TypeError)) throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
    throw new Error("Server is taking longer than expected. Please try again.");
  } finally {
    clearTimeout(timer);
  }
}
