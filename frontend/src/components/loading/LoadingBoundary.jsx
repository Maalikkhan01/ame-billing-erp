import { useEffect, useState, useSyncExternalStore } from "react";
import { serverConnection } from "../../services/serverConnection";
import ServerLoader from "./ServerLoader";
import "./Loading.css";

export default function LoadingBoundary({ children }) {
  const state = useSyncExternalStore(serverConnection.subscribe, serverConnection.getSnapshot);
  const wantsOverlay = state.pending > 0 && (state.phase === "connecting" || state.loginPending > 0);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    // One warm-up on open; no periodic keep-alive.
    void serverConnection.ensureReady().catch(() => {});
  }, []);

  useEffect(() => {
    // Visibility debounce only; requests and navigation never wait for animation.
    const timer = setTimeout(() => setShowOverlay(wantsOverlay), wantsOverlay ? 180 : 0);
    return () => clearTimeout(timer);
  }, [wantsOverlay]);

  const showNotice = state.error && (state.foregroundFailure || state.uncertainWrite);
  const visible = wantsOverlay && showOverlay;
  return (
    <>
      <div inert={visible ? true : undefined}>{children}</div>
      {state.pending > 0 && !visible && <div className="ame-network-bar no-print" aria-hidden="true"><span /></div>}
      {visible && <ServerLoader signingIn={state.phase === "ready" && state.loginPending > 0} />}
      {showNotice && !visible && (
        <aside className="ame-connection-notice no-print" role="alert">
          <strong>Server connection interrupted</strong>
          <p>{state.error}</p>
          <p>{state.uncertainWrite ? "A save may already have succeeded. Check the records before retrying." : "Reconnect, then retry the original action or reload the page if needed."}</p>
          <div>
            <button type="button" onClick={() => {
              void serverConnection.ensureReady({ force: true }).catch(() => {});
            }} disabled={state.retrying}>{state.retrying ? "Reconnecting..." : "Retry connection"}</button>
            <button type="button" onClick={() => { serverConnection.dismiss(); }}>Dismiss</button>
          </div>
        </aside>
      )}
    </>
  );
}
