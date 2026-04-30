import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { cn } from "@/lib/utils";

export function Header() {
  const { translations, isArabic } = useAppContext();
  const text = translations.header;
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const slides = text.carousel && text.carousel.length > 0 ? text.carousel : [];
  const slidesSignature = slides.length > 0 ? slides.join("|") : "static";
  const [activeSlide, setActiveSlide] = useState(0);
  const currentSlideIndex = slides.length > 0 ? activeSlide % slides.length : 0;

  const isHomePage = normalizedPath === "/";

  useEffect(() => {
    if (!isHomePage) {
      return;
    }
    setActiveSlide(0);
  }, [isHomePage, slidesSignature]);

  useEffect(() => {
    if (!isHomePage || slides.length <= 1) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [activeSlide, isHomePage, slides.length, slidesSignature]);

  if (!isHomePage) {
    return null;
  }

  return (
    <header className="border-b border-white/60 bg-transparent">
      <div
        className={cn(
          "mx-auto w-full px-4 py-4 text-center sm:px-6 sm:py-5 lg:px-4",
          "max-w-[1320px]"
        )}
      >
        <div className={cn("mx-auto max-w-3xl space-y-3", isArabic ? "text-right" : "text-center")}>
          <Badge className="mx-auto normal-case tracking-[0.3em] sm:inline-flex">
            InvoiceMix
          </Badge>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold leading-tight text-slate-950 sm:text-3xl md:text-4xl">
              {text.tagline}
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              {text.description}
            </p>
          </div>

          {slides.length > 0 && (
            <Card className="overflow-hidden border-blue-100/80 bg-white/90">
              <CardContent className="p-0">
                <div className="overflow-hidden px-4 py-4 md:px-6 md:py-4">
                  <div
                    className="flex transition-transform duration-500 ease-out"
                    style={{ transform: `translateX(-${currentSlideIndex * 100}%)` }}
                  >
                    {slides.map((message, index) => {
                      const title = text.carouselTitles?.[index] ?? `0${index + 1}`;
                      const variant = index % 3;
                      const badgeVariant =
                        variant === 0 ? "accent" : variant === 1 ? "default" : "secondary";

                      return (
                        <article
                          key={`${slidesSignature}-${index}`}
                          className="flex min-h-[84px] min-w-full flex-col items-center justify-start gap-3 text-center md:min-h-[90px]"
                          aria-hidden={index !== currentSlideIndex}
                          aria-live={index === currentSlideIndex ? "polite" : "off"}
                        >
                          <Badge variant={badgeVariant} className="normal-case tracking-[0.18em]">
                            {title}
                          </Badge>
                          <p className="max-w-xl text-sm leading-6 text-slate-600">
                            {message}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
                {slides.length > 1 && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 md:px-5">
                    <div className="flex justify-center gap-2">
                      {slides.map((_, index) => (
                        <Button
                          key={`carousel-dot-${index}`}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setActiveSlide(index)}
                          className={cn(
                            "h-2.5 rounded-full p-0 transition-all hover:bg-transparent",
                            index === currentSlideIndex
                              ? "w-10 bg-blue-600 shadow-sm shadow-blue-500/30"
                              : "w-7 bg-slate-300 hover:bg-blue-300"
                          )}
                          aria-label={text.carouselAria.replace("{{index}}", String(index + 1))}
                          aria-pressed={index === currentSlideIndex}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </header>
  );
}
