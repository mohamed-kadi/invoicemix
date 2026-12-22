import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAppContext } from "../context/AppContext";

const AboutPage = () => {
  const { translations, isArabic } = useAppContext();
  const about = translations.about;

  return (
    <div className={`mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 ${isArabic ? "text-right" : ""}`}>
      <Card>
        <CardHeader className="space-y-3">
          <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{about.title}</h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">{about.intro}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc space-y-3 ps-5 text-sm leading-6 text-slate-600 marker:text-blue-600">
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
