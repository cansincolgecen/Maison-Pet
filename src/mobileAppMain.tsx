import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { LiveAnnouncer, SkipToContent } from "./components/AccessibilityPrimitives";
import { MobileAppShell } from "./components/MobileAppShell";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { AppStateProvider } from "./context/AppStateContext";
import "./index.css";

function MobileAppStandalone() {
  const [announcement, setAnnouncement] = useState<string>("");

  return (
    <AccessibilityProvider onAnnounce={setAnnouncement}>
      <AppStateProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1E2D24]">
          <SkipToContent targetId="main-content" />
          <LiveAnnouncer message={announcement} />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <MobileAppShell onAnnounce={setAnnouncement} />
          </main>
        </div>
      </AppStateProvider>
    </AccessibilityProvider>
  );
}

createRoot(document.getElementById("root")!).render(<MobileAppStandalone />);
