import React from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from 'react-helmet-async';
import App from "./App.tsx";
import "./index.css";
import { LanguageProvider } from "./context/LanguageContext";

const CACHE_RESET_KEY = 'dd_cache_reset_v2';

const resetLegacyCaches = async () => {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  if (localStorage.getItem(CACHE_RESET_KEY) === 'done') return;

  const keys = await caches.keys();
  const legacyCachePrefixes = ['product-images', 'api-products', 'api-categories', 'api-banners'];

  await Promise.all(
    keys
      .filter((key) => legacyCachePrefixes.some((prefix) => key.startsWith(prefix)))
      .map((key) => caches.delete(key))
  );

  localStorage.setItem(CACHE_RESET_KEY, 'done');
};

resetLegacyCaches().catch(() => {
  // noop: cache reset is best effort
});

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
