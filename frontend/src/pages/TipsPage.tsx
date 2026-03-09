import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
          <Badge className="w-fit normal-case tracking-[0.18em]">Workflow Tips</Badge>
          <CardTitle className="text-2xl sm:text-3xl">{sidebar.tipsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-6 text-slate-600 marker:text-blue-600">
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
