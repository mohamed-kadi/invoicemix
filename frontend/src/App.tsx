import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { NavBar } from "@/components/layout/NavBar";
import { AppProviders, useAppContext } from "@/context/AppContext";

const FeaturesPage = lazy(() => import("@/pages/FeaturesPage"));
const HomePage = lazy(() => import("@/pages/HomePage"));
const UploadPage = lazy(() => import("@/pages/UploadPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const TipsPage = lazy(() => import("@/pages/TipsPage"));

const routerBasename =
  import.meta.env.BASE_URL === "/"
    ? undefined
    : import.meta.env.BASE_URL.replace(/\/$/, "");

function RoutedApp() {
  const { isArabic } = useAppContext();

  return (
    <div className={`min-h-screen ${isArabic ? "font-[\"Cairo\"]" : ""}`}>
      <NavBar />
      <Header />
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading...</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/manual" element={<FeaturesPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tips" element={<TipsPage />} />
        </Routes>
      </Suspense>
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
