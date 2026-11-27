// Read-only helper for the site designs (A034): dumps the full live lists the designs need
// (active recalls on our products, strong signals) as JSON so the mock-ups use real rows, not "N more".
// Writes nothing. Dev route only: /design-data
import { MssmRecall, MssmSignal } from "@mssm-morning-run/sdk";
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";

const plain = (o: object) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith("$")));

function DesignData(): React.ReactElement {
  const client = useOsdkClient();
  const [out, setOut] = useState("loading…");

  useEffect(() => {
    void (async () => {
      try {
        const recalls = (await client(MssmRecall).where({ isActive: true, nMatchedProducts: { $gt: 0 } }).fetchPage({ $pageSize: 500 })).data;
        const signals = (await client(MssmSignal).where({ isRanked: true, rankInBucket: { $lte: 3 } }).fetchPage({ $pageSize: 500 })).data;
        setOut(JSON.stringify({ recalls: recalls.map(plain), signals: signals.map(plain) }, null, 1));
      } catch (e) {
        setOut(`error: ${String(e)}`);
      }
    })();
  }, [client]);

  return <pre id="design-data">{out}</pre>;
}

export default DesignData;
