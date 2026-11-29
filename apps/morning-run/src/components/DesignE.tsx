// A046: design E (the tool prototype) running inside the app, full screen, fed by live Foundry data (read-only).
// public/design-e/ is a generated copy of docs/02-design-thinking/site-designs-v2/E-tool (tools/app/sync_design_e.mjs).
// Round 5 (R1): the frame is sandboxed WITHOUT allow-same-origin, so it cannot read this origin's storage (the OSDK
// token) or call Foundry. Data goes in and decisions come out only by postMessage (src/designE/host.ts).
// Decision buttons are checked against the MSSM Case Actions in practice mode only (validate, never saved).
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useRef, useState } from "react";
import { connectFrame, frameSrc, startSession } from "@/designE/host";

const BASE = `${import.meta.env.BASE_URL}design-e/`;
/** allow-modals: Report "Print / PDF"; allow-popups(-to-escape-sandbox): source links open in a normal tab. */
export const FRAME_SANDBOX = "allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals";

function DesignE(): React.ReactElement {
  const client = useOsdkClient();
  const frame = useRef<HTMLIFrameElement>(null);
  // The parent URL (/app?asof=…#screen) opens design E at that date and screen (QA Q5-04). The frame mirrors its own
  // moves back with history.replaceState (no event); a hash typed or changed by the user (hashchange / back-forward)
  // reopens the frame there.
  const [src, setSrc] = useState(() => frameSrc(BASE, window.location.search, window.location.hash));
  useEffect(() => {
    const follow = () => setSrc(frameSrc(BASE, window.location.search, window.location.hash));
    window.addEventListener("hashchange", follow);
    window.addEventListener("popstate", follow);
    return () => {
      window.removeEventListener("hashchange", follow);
      window.removeEventListener("popstate", follow);
    };
  }, []);

  useEffect(() => {
    const s = startSession(client, BASE); // one bundle per browser session (R17)
    return frame.current ? connectFrame(frame.current, s) : undefined;
  }, [client]);

  return (
    <iframe
      ref={frame}
      title="Medication Safety Signal Monitor"
      src={src}
      sandbox={FRAME_SANDBOX}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", border: 0, display: "block" }}
    />
  );
}

export default DesignE;
