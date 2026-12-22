import { HomeHero } from "@/features/home/HomeHero";
import { ArrowRight, FileSpreadsheet, Keyboard } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const HomePage = () => {
  const { translations, isArabic, savedScenarios } = useAppContext();
  const text = translations;

  const primaryActions = [
    {
      title: text.excelForm.title,
      description: text.header.uploadHint,
      to: "/upload#workspace-primary",
      icon: FileSpreadsheet,
    },
    {
      title: text.manualForm.title,
      description: text.header.manualHint,
      to: "/manual#workspace-primary",
      icon: Keyboard,
    },
  ];

  return (
    <>
      <HomeHero />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-4">
        <section
          aria-label={text.header.tagline}
          className={cn(
            "grid gap-4 md:grid-cols-2",
            isArabic ? "text-right" : "text-left"
          )}
        >
          {primaryActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.to} className="rounded-lg border-slate-200 bg-white shadow-sm">
                <CardContent className="flex h-full flex-col gap-5 p-5">
                  <div className={cn("flex items-center gap-3", isArabic && "flex-row-reverse")}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="text-base font-semibold text-slate-950">{action.title}</h2>
                  </div>
                  <p className="text-sm leading-6 text-slate-600">
                    {action.description}
                  </p>
                  <Button asChild className="mt-auto w-full">
                    <Link to={action.to} aria-label={action.title}>
                      {text.start}
                      <ArrowRight className={cn("h-4 w-4", isArabic && "rotate-180")} />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </section>

        {savedScenarios.length > 0 && (
          <div
            className={cn(
              "mt-5 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between",
              isArabic && "sm:flex-row-reverse sm:text-right"
            )}
          >
            <p className="text-sm font-medium text-slate-700">
              {(savedScenarios.length === 1
                ? text.saved.countLabelSingle
                : text.saved.countLabelPlural
              ).replace("{{count}}", String(savedScenarios.length))}
            </p>
            <Button asChild variant="outline">
              <Link to="/manual#workspace-scenarios">{text.saved.title}</Link>
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default HomePage;
