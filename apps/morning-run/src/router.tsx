import AuthCallback from "@/AuthCallback";
import Home from "@/Home";
import CaseCheck from "@/components/CaseCheck";
import CaseLifecycle from "@/components/CaseLifecycle";
import DesignData from "@/components/DesignData";
import Ledger from "@/components/Ledger";
import LedgerSpike from "@/components/LedgerSpike";
import Spike from "@/components/Spike";
import { createBrowserRouter } from "react-router-dom";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <Home />,
    },
    {
      // T5.0 spike page (A025), kept as evidence
      path: "/spike",
      element: <Spike />,
    },
    {
      // C4 check (D060): Case type + Actions visible via SDK 0.4.0; validate only
      path: "/case-check",
      element: <CaseCheck />,
    },
    {
      // C6 lifecycle test (D060): practice run on load; save run only by button
      path: "/case-lifecycle",
      element: <CaseLifecycle />,
    },
    {
      // A034 site designs: read-only dump of the full recall + signal lists
      path: "/design-data",
      element: <DesignData />,
    },
    {
      // A035 compute ledger: every load since the first, calibrated estimate (read-only)
      path: "/ledger",
      element: <Ledger />,
    },
    {
      // A035 ledger spike S1: read-only load receipts (transactions + jobs) for 3 datasets
      path: "/ledger-spike",
      element: <LedgerSpike />,
    },
    {
      // This is the route defined in your application's redirect URL
      path: "/auth/callback",
      element: <AuthCallback />,
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
