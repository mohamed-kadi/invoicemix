import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  Link,
} from "react-router-dom";
import { AppProviders, useAppContext } from "./context/AppContext";
import type { Language } from "./types";
import brandLogo from "./assets/invoicemix-logo.svg";
import {
  clearSession,
  loadSession,
  registerUser,
  saveSession,
  signInUser,
} from "./utils/auth";

const FeaturesPage = lazy(() => import("./pages/FeaturesPage"));
const UploadPage = lazy(() => import("./pages/UploadPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const TipsPage = lazy(() => import("./pages/TipsPage"));

const NAV_ITEMS = [
  { path: "/", labelKey: "features" as const },
  { path: "/upload", labelKey: "upload" as const },
  { path: "/about", labelKey: "about" as const },
  { path: "/tips", labelKey: "tips" as const },
];

const LANGUAGE_CODES: Language[] = ["en", "fr", "ar"];
const routerBasename =
  import.meta.env.BASE_URL === "/"
    ? undefined
    : import.meta.env.BASE_URL.replace(/\/$/, "");

function NavBar() {
  const { translations, language, setLanguage, isArabic } = useAppContext();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [authMode, setAuthMode] = useState<"sign-in" | "sign-up" | null>(null);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState(() => loadSession());

  const currentPath = location.pathname;
  const text = translations.nav;
  const hasDesktopRail = currentPath === "/" || currentPath === "/upload";

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, language]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setAuthMode(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = () => {
    clearSession();
    setSessionUser(null);
  };

  const openAuthModal = (mode: "sign-in" | "sign-up") => {
    setAuthMode(mode);
    setAuthError(null);
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
    setAuthConfirmPassword("");
  };

  const closeAuthModal = () => {
    setAuthMode(null);
    setAuthError(null);
  };

  const handleAuthSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    if (authMode === "sign-in") {
      const result = signInUser(authEmail, authPassword);
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }
      saveSession(result.user);
      setSessionUser(result.user);
      closeAuthModal();
      return;
    }

    if (authPassword.length < 8) {
      setAuthError("Password must be at least 8 characters long.");
      return;
    }

    if (authPassword !== authConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    const result = registerUser(authName, authEmail, authPassword);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    saveSession(result.user);
    setSessionUser(result.user);
    closeAuthModal();
  };

  return (
    <>
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div
          className={`mx-0 w-full px-4 sm:px-6 ${
            hasDesktopRail ? "lg:px-0" : "max-w-[1320px] lg:px-4"
          }`}
        >
          <div
            className={`flex h-14 items-center justify-between gap-3 ${
              isArabic ? "flex-row-reverse" : ""
            } ${hasDesktopRail ? "lg:grid lg:grid-cols-[252px_minmax(0,1fr)_auto] lg:gap-0" : ""
            }`}
          >
            <div className={`flex items-center ${isArabic ? "justify-end" : "justify-start"} ${
              hasDesktopRail ? "lg:h-14 lg:px-3" : ""
            }`}>
              <Link
                to="/"
                className={`inline-flex items-center gap-2 rounded-full px-1 py-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  hasDesktopRail ? "lg:w-full lg:rounded-xl lg:px-2" : ""
                }`}
                aria-label={translations.header.homeLinkAria}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm shadow-brand/10 ring-1 ring-brand/10">
                  <img src={brandLogo} alt="InvoiceMix logo" className="h-6 w-6" />
                </span>
                <span className="hidden text-sm font-semibold tracking-wide text-slate-700 sm:inline">
                  InvoiceMix
                </span>
              </Link>
            </div>
            <div
              className={`flex flex-wrap items-center gap-1 sm:gap-2 ${
                isArabic ? "justify-end text-right" : "justify-start"
              } ${hasDesktopRail ? "lg:col-start-2 lg:pl-6" : ""}`}
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={currentPath === item.path ? "page" : undefined}
                  className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                    currentPath === item.path
                      ? "bg-brand/10 text-brand"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {text[item.labelKey]}
                </Link>
              ))}
            </div>
            <div className={`flex items-center gap-2 ${hasDesktopRail ? "lg:col-start-3 lg:pr-4" : ""}`}>
              {sessionUser ? (
                <>
                  <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 sm:inline">
                    {sessionUser.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-red-300 hover:text-red-600"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal("sign-in")}
                    className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-brand/60 hover:text-brand"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal("sign-up")}
                    className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-dark"
                  >
                    Sign up
                  </button>
                </>
              )}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={isMenuOpen}
                  aria-label={translations.languageSelectorAria}
                  className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-brand/60 hover:text-brand"
                >
                  <span className="sr-only">{text.languageLabel}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-5 w-5"
                  >
                    <path d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9Z" />
                    <path d="M3.6 9h16.8" />
                    <path d="M3.6 15h16.8" />
                    <path d="M12 3c-2.5 3-3.75 6-3.75 9s1.25 6 3.75 9c2.5-3 3.75-6 3.75-9s-1.25-6-3.75-9Z" />
                  </svg>
                </button>
                {isMenuOpen && (
                  <div
                    className="absolute right-0 z-50 mt-2 max-h-48 min-w-[9rem] overflow-auto rounded-xl border border-slate-200 bg-white shadow-xl"
                    role="menu"
                  >
                    {LANGUAGE_CODES.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={`flex w-full items-center justify-between px-3 py-2 text-sm transition ${
                          language === code
                            ? "bg-brand text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                        role="menuitem"
                      >
                        <span>{translations.languages[code]}</span>
                        {language === code && <span>•</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
      {authMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-8"
          role="dialog"
          aria-modal="true"
          onClick={closeAuthModal}
        >
          <section
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-950/10"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {authMode === "sign-in" ? "Sign in" : "Create account"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {authMode === "sign-in"
                    ? "Use your account to continue."
                    : "Create your InvoiceMix account in a few seconds."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                className="rounded-md px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close auth modal"
              >
                x
              </button>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleAuthSubmit}>
              {authMode === "sign-up" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700">Full name</label>
                  <input
                    type="text"
                    value={authName}
                    onChange={(event) => setAuthName(event.target.value)}
                    required
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
                    placeholder="Jane Doe"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                  required
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
                  placeholder="you@company.com"
                />
              </div>

              <div className={authMode === "sign-up" ? "grid gap-4 sm:grid-cols-2" : ""}>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Password</label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                    required
                    className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
                    placeholder="••••••••"
                  />
                </div>
                {authMode === "sign-up" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Confirm password
                    </label>
                    <input
                      type="password"
                      value={authConfirmPassword}
                      onChange={(event) => setAuthConfirmPassword(event.target.value)}
                      required
                      className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40"
                      placeholder="••••••••"
                    />
                  </div>
                )}
              </div>

              {authError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                {authMode === "sign-in" ? "Sign in" : "Sign up"}
              </button>
            </form>

            <p className="mt-4 text-sm text-slate-600">
              {authMode === "sign-in" ? "No account yet?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() =>
                  openAuthModal(authMode === "sign-in" ? "sign-up" : "sign-in")
                }
                className="font-semibold text-brand hover:text-brand-dark"
              >
                {authMode === "sign-in" ? "Sign up" : "Sign in"}
              </button>
            </p>
          </section>
        </div>
      )}
    </>
  );
}

function Header() {
  const { translations, isArabic } = useAppContext();
  const text = translations.header;
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const hasDesktopRail = normalizedPath === "/" || normalizedPath === "/upload";
  const slides = text.carousel && text.carousel.length > 0 ? text.carousel : [];
  const showCarousel = slides.length > 0;
  const slidesSignature = slides.length > 0 ? slides.join("|") : "static";
  const [activeSlide, setActiveSlide] = useState(0);
  const currentSlideIndex = slides.length > 0 ? activeSlide % slides.length : 0;

  useEffect(() => {
    setActiveSlide(0);
  }, [slidesSignature, showCarousel]);

  useEffect(() => {
    if (!showCarousel || slides.length <= 1) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, slides.length, slidesSignature, showCarousel]);

  return (
    <header className="border-b border-slate-200 bg-white">
      <div
        className={`mx-0 w-full px-4 py-3 text-center sm:px-6 sm:py-4 lg:px-4 ${
          hasDesktopRail ? "lg:ml-[252px] lg:w-[calc(100%-252px)]" : "max-w-[1320px]"
        }`}
      >
        <div className={`mx-auto max-w-4xl space-y-2 ${isArabic ? "text-right" : "text-center"}`}>
          <p className="inline-flex items-center justify-center rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-dark">
            InvoiceMix
          </p>
          <h1 className="text-xl font-bold leading-tight text-slate-900 md:text-2xl">
            {text.tagline}
          </h1>
          {showCarousel && slides.length > 0 ? (
            <div className="w-full rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-slate-50 shadow-[0_10px_28px_rgba(15,23,42,0.06)]">
              <div className="overflow-hidden px-4 py-3 md:px-5 md:py-4">
                <div
                  className="flex transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${currentSlideIndex * 100}%)` }}
                >
                  {slides.map((message, index) => {
                    const title = text.carouselTitles?.[index] ?? `0${index + 1}`;
                    const variant = index % 3;
                    const gradient =
                      variant === 0
                        ? "from-emerald-50 via-white to-white"
                        : variant === 1
                        ? "from-sky-50 via-white to-white"
                        : "from-fuchsia-50 via-white to-white";
                    const border =
                      variant === 0
                        ? "border-emerald-100"
                        : variant === 1
                        ? "border-sky-100"
                        : "border-fuchsia-100";

                    return (
                      <article
                        key={`${slidesSignature}-${index}`}
                        className="flex min-h-[88px] min-w-full flex-col items-center justify-start gap-3 text-center md:min-h-[92px]"
                        aria-hidden={index !== currentSlideIndex}
                        aria-live={index === currentSlideIndex ? "polite" : "off"}
                      >
                        <div
                          className={`rounded-lg border ${border} bg-gradient-to-br ${gradient} px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-500`}
                        >
                          {title}
                        </div>
                        <p className="text-sm leading-snug text-slate-600">{message}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
              {slides.length > 1 && (
                <div className="border-t border-slate-100 px-4 py-2 md:px-5">
                  <div className="flex justify-center gap-2">
                  {slides.map((_, index) => (
                    <button
                      key={`carousel-dot-${index}`}
                      type="button"
                      onClick={() => setActiveSlide(index)}
                      className={`h-2.5 w-8 rounded-full transition ${
                        index === currentSlideIndex
                          ? "bg-brand shadow-md"
                          : "bg-slate-200 hover:bg-brand/70"
                      }`}
                      aria-label={text.carouselAria.replace(
                        "{{index}}",
                        String(index + 1)
                      )}
                      aria-pressed={index === currentSlideIndex}
                    />
                  ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-base text-slate-600">{text.description}</p>
          )}
        </div>
      </div>
    </header>
  );
}

function RoutedApp() {
  const { isArabic } = useAppContext();

  return (
    <div className={`min-h-screen bg-slate-100 ${isArabic ? "font-[\"Cairo\"]" : ""}`}>
      <NavBar />
      <Header />
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading...</div>}>
        <Routes>
          <Route path="/" element={<FeaturesPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tips" element={<TipsPage />} />
        </Routes>
      </Suspense>
      <Footer />
    </div>
  );
}

function Footer() {
  const { translations, isArabic } = useAppContext();
  const location = useLocation();
  const footer = translations.footer;
  const year = new Date().getFullYear();
  const hasDesktopRail = location.pathname === "/" || location.pathname === "/upload";

  return (
    <footer className="border-t border-slate-200 bg-white/90">
      <div
        className={`mx-0 flex w-full flex-col gap-2 px-4 py-6 text-center sm:px-6 md:flex-row md:items-center md:justify-between lg:px-4 ${
          hasDesktopRail
            ? "lg:ml-[252px] lg:w-[calc(100%-252px)]"
            : "max-w-[1320px]"
        } ${
          isArabic ? "md:flex-row-reverse md:text-right" : "md:text-left"
        }`}
      >
        <p className="text-sm text-slate-600">{footer.tagline}</p>
        <p className="text-xs text-slate-400">
          {footer.copyright.replace("{{year}}", String(year))}
        </p>
      </div>
    </footer>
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
