import AuthCallback from "@/AuthCallback";
import Home from "@/Home";
import CaseCheck from "@/components/CaseCheck";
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
      // This is the route defined in your application's redirect URL
      path: "/auth/callback",
      element: <AuthCallback />,
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
