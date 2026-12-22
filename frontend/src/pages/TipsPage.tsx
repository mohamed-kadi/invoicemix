import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAppContext } from "../context/AppContext";

const TipsPage = () => {
  const { translations, isArabic } = useAppContext();
  const sidebar = translations.sidebar;

  return (
    <div
      className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 ${
        isArabic ? "text-right" : ""
      }`}
    >
      <Card>
        <CardHeader className="space-y-3">
          <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{sidebar.tipsTitle}</h1>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-3 ps-5 text-sm leading-6 text-slate-600 marker:text-blue-600">
          {sidebar.tips.map((tip, index) => (
            <li key={`${index}-${tip.slice(0, 12)}`}>{tip}</li>
          ))}
        </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default TipsPage;
