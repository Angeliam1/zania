import React from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from 'react-helmet-async';
import App from "./App.tsx";
import "./index.css";
import { LanguageProvider } from "./context/LanguageContext";

// Force-clear ALL caches and unregister stale service workers
// This eliminates corrupted cached images from the old paused backend
const nukeStaleCache = async () => {
  if (typeof window === 'undefined') return;

  // 1. Unregister all service workers so they stop intercepting requests
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(r => r.unregister()));
  }

  // 2. Delete every Cache Storage entry
  if ('caches' in window) {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
  }
};

// Run once per session
const NUKE_KEY = 'dd_nuke_v3';
if (!sessionStorage.getItem(NUKE_KEY)) {
  sessionStorage.setItem(NUKE_KEY, '1');
  nukeStaleCache().catch(() => {});
}

const container = document.getElementById("root");

if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <HelmetProvider>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </HelmetProvider>
    </React.StrictMode>,
  );
} else {
  throw new Error(
    "Root element with ID 'root' was not found in the document. Ensure there is a corresponding HTML element with the ID 'root' in your HTML file.",
  );
}
