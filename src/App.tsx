/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState } from "react";
import { LiveAnnouncer, SkipToContent } from "./components/AccessibilityPrimitives";
import { WebVersionApp } from "./components/WebVersionApp";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { AppStateProvider } from "./context/AppStateContext";

const LazyMobileAppShell = lazy(() =>
  import("./components/MobileAppShell").then((mod) => ({
    default: mod.MobileAppShell,
  }))
);

export default function App() {
  const modParam =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("mod")
      : null;
  const isLegacyMobileAppMode = modParam === "uygulama";
  const [announcement, setAnnouncement] = useState<string>("");

  return (
    <AccessibilityProvider onAnnounce={setAnnouncement}>
      <AppStateProvider>
        <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1E2D24]">
          <SkipToContent targetId="main-content" />
          <LiveAnnouncer message={announcement} />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            {isLegacyMobileAppMode ? (
              <Suspense
                fallback={
                  <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-sm text-[#3F4D44]">
                    Yükleniyor...
                  </div>
                }
              >
                <LazyMobileAppShell onAnnounce={setAnnouncement} />
              </Suspense>
            ) : (
              <WebVersionApp onAnnounce={setAnnouncement} />
            )}
          </main>
        </div>
      </AppStateProvider>
    </AccessibilityProvider>
  );
}
