import "./Loading.css";

export default function ServerLoader({ signingIn = false }) {
  return (
    <div className="ame-server-loader no-print" role="status" aria-live="polite" aria-label={signingIn ? "Signing in" : "Connecting to server"}>
      <div className="ame-loader-panel">
        <div className="ame-orbit" aria-hidden="true">
          <div className="ame-orbit-ring" />
          <div className="ame-orbit-track" />
          <div className="ame-orbit-logo">A M</div>
        </div>
        <h1>AME Billing ERP</h1>
        <p className="ame-loader-heading">{signingIn ? "Preparing your workspace" : "Connecting to server"}</p>
        <div className="ame-loader-progress" aria-hidden="true"><span /></div>
        <p className="ame-loader-caption">{signingIn ? "Signing in securely..." : "The server is starting. Please wait..."}</p>
      </div>
    </div>
  );
}
