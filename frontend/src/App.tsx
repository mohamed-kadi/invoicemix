import { AccountPreview } from "@/features/accounts/AccountPreview";
import { Plans } from "@/features/accounts/Plans";
import { useLayoutEffect, useRef } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { NavBar } from "@/components/layout/NavBar";
import { AppProviders, useAppContext } from "@/context/AppContext";

import ManualPage from "@/pages/ManualPage";
import HomePage from "@/pages/HomePage";
import UploadPage from "@/pages/UploadPage";
import AboutPage from "@/pages/AboutPage";
import TipsPage from "@/pages/TipsPage";

const routerBasename =
  import.meta.env.BASE_URL === "/"
    ? undefined
    : import.meta.env.BASE_URL.replace(/\/$/, "");

function RoutedApp() {
  const { isArabic, translations } = useAppContext();
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);

  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      if (previousPath.current !== pathname) document.getElementById("main")?.focus({ preventScroll: true });
    }
    previousPath.current = pathname;
  }, [pathname, hash]);

  useLayoutEffect(() => {
    const title = document.querySelector("main h1")?.textContent;
    document.title = title ? title + " · InvoiceMix" : "InvoiceMix";
  }, [pathname, translations]);

  return (
    <div className={`flex min-h-screen flex-col ${isArabic ? "font-[\"Cairo\"]" : ""}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">
        {translations.skip}
      </a>
      <NavBar />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/plans" element={<Plans standalone />} />
          <Route path="/sign-in" element={<AccountPreview />} />
          <Route path="/sign-up" element={<AccountPreview signup />} />
          <Route path="/manual" element={<ManualPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tips" element={<TipsPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <AppProviders>
        <RoutedApp />
      </AppProviders>
    </BrowserRouter>
  );
}

export default App;
