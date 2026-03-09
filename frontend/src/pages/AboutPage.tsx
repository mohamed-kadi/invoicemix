import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "../context/AppContext";

const AboutPage = () => {
  const { translations, isArabic } = useAppContext();
  const about = translations.about;

  return (
    <div className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 ${isArabic ? "text-right" : ""}`}>
      <Card>
        <CardHeader className="space-y-3">
          <Badge className="w-fit normal-case tracking-[0.18em]">About InvoiceMix</Badge>
          <CardTitle className="text-2xl sm:text-3xl">{about.title}</CardTitle>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">{about.intro}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc space-y-3 pl-5 text-sm leading-6 text-slate-600 marker:text-blue-600">
          {about.bullets.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
          <p className="text-sm leading-6 text-slate-600">{about.closing}</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AboutPage;
